
import pytest

from datetime import datetime, timezone
from fastapi.testclient import TestClient

from backend.app.main import app
from backend.app.services import database

@pytest.fixture
def client(tmp_path, monkeypatch):

    test_db = tmp_path / "test_api.db"

    monkeypatch.setattr(
        database,
        "DATABASE_PATH",
        test_db
    )

    with TestClient(app) as test_client:
        yield test_client

@pytest.fixture
def seeded_client(client):

    timestamp = datetime.now(
        timezone.utc
    ).isoformat()

    records = [
        {
            "event": "DNS_QUERY",
            "domain": "normal.test",
            "risk_level": "NOT_ASSESSED",
            "assessment_status": "QUERY_ONLY",
            "packet_type": "QUERY",
        },
        {
            "event": "DNS_RESPONSE",
            "domain": "normal.test",
            "threat_score": 0,
            "risk_level": "NORMAL",
            "assessment_status": "ASSESSED",
            "packet_type": "RESPONSE",
        },
        {
            "event": "DNS_QUERY",
            "domain": "conflict.test",
            "risk_level": "NOT_ASSESSED",
            "assessment_status": "QUERY_ONLY",
            "packet_type": "QUERY",
        },
        {
            "event": "DNS_RESPONSE",
            "domain": "conflict.test",
            "threat_score": 75,
            "risk_level": "CRITICAL",
            "assessment_status": "ASSESSED",
            "packet_type": "RESPONSE",
        },
        {
            "event": "DNS_ALERT",
            "domain": "conflict.test",
            "threat_score": 75,
            "risk_level": "CRITICAL",
            "assessment_status": "ASSESSED",
            "packet_type": "RESPONSE",
        },
    ]

    for record in records:

        database.insert_dns_event({
            "timestamp": timestamp,
            "transaction_id": 1001,
            "client": "192.168.50.10",
            "server": "192.168.50.20",
            "answers": [],
            "ttl": [],
            "reasons": [],
            "alerts": [],
            **record,
        })

    return client

# 1. Health check

def test_health_check(client):

    response = client.get("/api/health")

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

# 2. DNS events retrieval

def test_dns_events(seeded_client):

    response = seeded_client.get("/api/events")

    assert response.status_code == 200

    data = response.json()

    assert data["status"] == "success"
    assert data["total_events"] == 5
    assert data["returned_events"] == 5
    assert len(data["events"]) == 5

# 3. DNS events pagination

def test_events_pagination(seeded_client):

    first = seeded_client.get(
        "/api/events?limit=2&offset=0"
    ).json()

    second = seeded_client.get(
        "/api/events?limit=2&offset=2"
    ).json()

    assert first["returned_events"] == 2
    assert second["returned_events"] == 2

    first_ids = {
        event["id"] for event in first["events"]
    }

    second_ids = {
        event["id"] for event in second["events"]
    }

    assert first_ids.isdisjoint(second_ids)
    assert min(first_ids) > max(second_ids)
    assert first["total_events"] == 5
    assert second["total_events"] == 5

# 4. Invalid pagination limit

def test_invalid_limit(client):

    for endpoint in ["/api/events", "/api/alerts"]:

        for limit in [0, -1, 1001]:

            response = client.get(
                endpoint,
                params={"limit": limit}
            )

            assert response.status_code == 422

# 5. Negative offset

def test_negative_offset(client):

    for endpoint in ["/api/events", "/api/alerts"]:

        response = client.get(
            endpoint,
            params={"offset": -1}
        )

        assert response.status_code == 422

# 6. Security alerts retrieval

def test_security_alerts(seeded_client):

    response = seeded_client.get("/api/alerts")

    assert response.status_code == 200

    data = response.json()

    assert data["status"] == "success"
    assert data["total_alerts"] == 1
    assert data["returned_alerts"] == 1

    alert = data["alerts"][0]

    assert alert["event"] == "DNS_ALERT"
    assert alert["risk_level"] == "CRITICAL"
    assert alert["threat_score"] == 75

# 7. Security alerts pagination

def test_alerts_pagination(seeded_client):

    first = seeded_client.get(
        "/api/alerts?limit=1&offset=0"
    ).json()

    second = seeded_client.get(
        "/api/alerts?limit=1&offset=1"
    ).json()

    assert first["total_alerts"] == 1
    assert first["returned_alerts"] == 1

    assert second["total_alerts"] == 1
    assert second["returned_alerts"] == 0
    assert second["alerts"] == []

# 8. Analytics overview

def test_analytics_overview(seeded_client):

    response = seeded_client.get(
        "/api/analytics/overview"
    )

    assert response.status_code == 200

    data = response.json()["overview"]

    assert data["total_events"] == 4
    assert data["total_queries"] == 2
    assert data["total_responses"] == 2
    assert data["assessed_events"] == 2
    assert data["suspicious_events"] == 1
    assert data["critical_events"] == 1
    assert data["unique_domains"] == 2
    assert data["highest_threat_score"] == 75

    assert data["average_threat_score"] == (
        pytest.approx(37.5)
    )

# 9. Duplicate alert exclusion

def test_duplicate_alert_exclusion(seeded_client):

    events = seeded_client.get(
        "/api/events"
    ).json()

    overview = seeded_client.get(
        "/api/analytics/overview"
    ).json()["overview"]

    assert events["total_events"] == 5

    assert overview["total_events"] == 4

    assert overview["total_events"] == (
        overview["total_queries"]
        + overview["total_responses"]
    )

    assert overview["suspicious_events"] == 1
    assert overview["critical_events"] == 1

# 10. Risk distribution

def test_risk_distribution(seeded_client):

    response = seeded_client.get(
        "/api/analytics/risk-distribution"
    )

    assert response.status_code == 200

    distribution = response.json()["distribution"]

    assert distribution["NORMAL"] == 1
    assert distribution["LOW"] == 0
    assert distribution["MEDIUM"] == 0
    assert distribution["HIGH"] == 0
    assert distribution["CRITICAL"] == 1
    assert distribution["NOT_ASSESSED"] == 2
    assert distribution["UNKNOWN"] == 0

    assert sum(distribution.values()) == 4

# 11. Top queried domains

def test_top_domains(seeded_client):

    response = seeded_client.get(
        "/api/analytics/top-domains?limit=10"
    )

    assert response.status_code == 200

    domains = response.json()["domains"]

    assert len(domains) == 2

    counts = {
        item["domain"]: item["query_count"]
        for item in domains
    }

    assert counts == {
        "normal.test": 1,
        "conflict.test": 1,
    }

# 12. Suspicious threat retrieval

def test_threats(seeded_client):

    response = seeded_client.get(
        "/api/analytics/threats"
    )

    assert response.status_code == 200

    data = response.json()

    assert data["returned_threats"] == 1

    threat = data["threats"][0]

    assert threat["event"] == "DNS_RESPONSE"
    assert threat["domain"] == "conflict.test"
    assert threat["threat_score"] == 75
    assert threat["risk_level"] == "CRITICAL"

# 13. Empty database handling

def test_empty_database(client):

    events = client.get("/api/events").json()

    alerts = client.get("/api/alerts").json()

    overview = client.get(
        "/api/analytics/overview"
    ).json()["overview"]

    assert events["total_events"] == 0
    assert events["events"] == []

    assert alerts["total_alerts"] == 0
    assert alerts["alerts"] == []

    assert overview["total_events"] == 0
    assert overview["suspicious_events"] == 0
    assert overview["critical_events"] == 0
    assert overview["average_threat_score"] == 0