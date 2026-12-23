import pytest

from fastapi import FastAPI
from fastapi.testclient import TestClient

from backend.app.routes.simulation import router


app = FastAPI()
app.include_router(router)

client = TestClient(app)


def test_simulation_scenarios():
    response = client.get(
        "/api/simulation/scenarios"
    )

    assert response.status_code == 200

    data = response.json()

    assert data["mode"] == "SIMULATION"
    assert len(data["scenarios"]) == 7


@pytest.mark.parametrize(
    "scenario,score,risk,alert_count",
    [
        ("normal", 0, "NORMAL", 0),
        ("low_ttl", 10, "LOW", 1),
        ("suspicious_ip", 25, "MEDIUM", 1),
        ("untrusted_dns", 35, "MEDIUM", 1),
        ("unsolicited_response", 35, "MEDIUM", 1),
        ("conflicting_answers", 75, "CRITICAL", 1),
        ("combined_anomalies", 100, "CRITICAL", 4),
    ],
)
def test_simulation_results(
    scenario,
    score,
    risk,
    alert_count
):
    response = client.post(
        "/api/simulation/run",
        json={"scenario": scenario}
    )

    assert response.status_code == 200

    data = response.json()

    assert data["status"] == "success"
    assert data["mode"] == "SIMULATION"
    assert data["scenario"] == scenario

    assessment = data["assessment"]

    assert assessment["threat_score"] == score
    assert assessment["risk_level"] == risk
    assert assessment["alert_count"] == alert_count
    assert len(data["alerts"]) == alert_count

    assert data["security_alert_generated"] == (
        score > 0
    )


def test_invalid_simulation_scenario():
    response = client.post(
        "/api/simulation/run",
        json={"scenario": "invalid_scenario"}
    )

    assert response.status_code == 422


def test_missing_simulation_scenario():
    response = client.post(
        "/api/simulation/run",
        json={}
    )

    assert response.status_code == 422


def test_simulation_isolation():
    client.post(
        "/api/simulation/run",
        json={"scenario": "combined_anomalies"}
    )

    response = client.post(
        "/api/simulation/run",
        json={"scenario": "normal"}
    )

    assert response.status_code == 200

    data = response.json()

    assert data["assessment"]["threat_score"] == 0
    assert data["assessment"]["risk_level"] == "NORMAL"
    assert data["alerts"] == []

    assert data["packet_evidence"]["source_ip"] == (
        "192.0.2.53"
    )

    assert data["packet_evidence"]["answers"][0]["ttl"] == 300
