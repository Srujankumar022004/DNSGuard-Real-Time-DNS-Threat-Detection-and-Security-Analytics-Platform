
import json
import time

from contextlib import closing

import pytest
from scapy.all import IP, UDP, DNS, DNSQR, DNSRR

from backend.app.services import database
from backend.app.detection import packet_capture as capture
from backend.app.detection.query_tracker import QueryTracker
from backend.app.detection.rule_engine import DNSRuleEngine

@pytest.fixture
def test_storage(tmp_path, monkeypatch):

    db_path = tmp_path / "test_dnsguard.db"
    event_log = tmp_path / "dns_events.jsonl"
    alert_log = tmp_path / "security_alerts.jsonl"

    monkeypatch.setattr(
        database, "DATABASE_PATH", db_path
    )

    monkeypatch.setattr(
        capture, "EVENT_LOG", event_log
    )

    monkeypatch.setattr(
        capture, "ALERT_LOG", alert_log
    )

    monkeypatch.setattr(
        capture, "tracker", QueryTracker()
    )

    monkeypatch.setattr(
        capture,
        "rule_engine",
        DNSRuleEngine(
            trusted_dns=["192.168.19.2"],
            latency_threshold_ms=2000,
            low_ttl_threshold=1
        )
    )

    database.initialize_database()
    capture.statistics.clear()

    yield {
        "database": db_path,
        "event_log": event_log,
        "alert_log": alert_log
    }

    capture.statistics.clear()

def make_query(txid, domain, timestamp):

    packet = (
        IP(
            src="192.168.19.131",
            dst="192.168.19.2"
        )
        / UDP(sport=51000, dport=53)
        / DNS(
            id=txid,
            qr=0,
            rd=1,
            qd=DNSQR(qname=domain)
        )
    )

    packet = IP(bytes(packet))
    packet.time = timestamp

    return packet

def make_response(
    txid, domain, address, timestamp
):

    packet = (
        IP(
            src="192.168.19.2",
            dst="192.168.19.131"
        )
        / UDP(sport=53, dport=51000)
        / DNS(
            id=txid,
            qr=1,
            rd=1,
            ra=1,
            qd=DNSQR(qname=domain),
            an=DNSRR(
                rrname=domain,
                type="A",
                ttl=300,
                rdata=address
            )
        )
    )

    packet = IP(bytes(packet))
    packet.time = timestamp

    return packet

def get_records():

    with closing(database.get_connection()) as conn:

        return [
            dict(row)
            for row in conn.execute(
                "SELECT * FROM dns_events ORDER BY id"
            ).fetchall()
        ]

def read_jsonl(path):

    if not path.exists():
        return []

    return [
        json.loads(line)
        for line in path.read_text(
            encoding="utf-8"
        ).splitlines()
        if line.strip()
    ]

def test_database_initialization(test_storage):

    assert test_storage["database"].exists()

    with closing(database.get_connection()) as conn:

        table = conn.execute(
            """
            SELECT name FROM sqlite_master
            WHERE type = 'table'
            AND name = 'dns_events'
            """
        ).fetchone()

    assert table is not None

def test_query_persistence(test_storage):

    capture.process_packet(
        make_query(
            1001, "query.test", time.time()
        )
    )

    rows = get_records()

    assert len(rows) == 1
    assert rows[0]["event"] == "DNS_QUERY"
    assert rows[0]["domain"] == "query.test"
    assert rows[0]["threat_score"] is None
    assert rows[0]["risk_level"] == "NOT_ASSESSED"
    assert rows[0]["assessment_status"] == "QUERY_ONLY"

def test_normal_response_persistence(test_storage):

    now = time.time()

    capture.process_packet(
        make_query(1002, "normal.test", now)
    )

    capture.process_packet(
        make_response(
            1002,
            "normal.test",
            "192.0.2.10",
            now + 0.025
        )
    )

    rows = get_records()

    assert len(rows) == 2

    response = rows[1]

    assert response["event"] == "DNS_RESPONSE"
    assert response["threat_score"] == 0
    assert response["risk_level"] == "NORMAL"
    assert response["assessment_status"] == "ASSESSED"

    assert json.loads(
        response["answers"]
    ) == ["192.0.2.10"]

def test_latency_only_suppression(test_storage):

    now = time.time()

    capture.process_packet(
        make_query(1003, "latency.test", now)
    )

    capture.process_packet(
        make_response(
            1003,
            "latency.test",
            "192.0.2.20",
            now + 2.5
        )
    )

    rows = get_records()

    assert len(rows) == 2

    response = rows[1]

    assert response["threat_score"] == 0
    assert response["risk_level"] == "NORMAL"

    findings = json.loads(response["alerts"])

    assert any(
        finding["rule"] == "ABNORMAL_DNS_LATENCY"
        and finding["severity"] == "INFO"
        for finding in findings
    )

    assert not any(
        row["event"] == "DNS_ALERT"
        for row in rows
    )

    assert read_jsonl(
        test_storage["alert_log"]
    ) == []

def test_critical_alert_persistence(test_storage):

    now = time.time()

    capture.process_packet(
        make_query(1004, "conflict.test", now)
    )

    capture.process_packet(
        make_response(
            1004,
            "conflict.test",
            "192.0.2.30",
            now + 0.025
        )
    )

    capture.process_packet(
        make_response(
            1004,
            "conflict.test",
            "192.0.2.99",
            now + 0.050
        )
    )

    rows = get_records()

    alerts = [
        row for row in rows
        if row["event"] == "DNS_ALERT"
    ]

    assert len(rows) == 4
    assert len(alerts) == 1

    alert = alerts[0]

    assert alert["threat_score"] == 75
    assert alert["risk_level"] == "CRITICAL"

    findings = json.loads(alert["alerts"])

    assert any(
        finding["rule"] == "CONFLICTING_DNS_ANSWERS"
        for finding in findings
    )

    logs = read_jsonl(
        test_storage["alert_log"]
    )

    assert len(logs) == 1
    assert logs[0]["risk_level"] == "CRITICAL"

def test_json_event_logging(test_storage):

    now = time.time()

    capture.process_packet(
        make_query(1005, "logging.test", now)
    )

    capture.process_packet(
        make_response(
            1005,
            "logging.test",
            "192.0.2.40",
            now + 0.025
        )
    )

    logs = read_jsonl(
        test_storage["event_log"]
    )

    assert len(logs) == 2
    assert logs[0]["packet_type"] == "QUERY"
    assert logs[1]["packet_type"] == "RESPONSE"
    assert logs[1]["threat_score"] == 0

def test_no_processing_errors(test_storage):

    now = time.time()

    capture.process_packet(
        make_query(1006, "health.test", now)
    )

    capture.process_packet(
        make_response(
            1006,
            "health.test",
            "192.0.2.50",
            now + 0.025
        )
    )

    assert capture.statistics["processing_errors"] == 0
    assert capture.statistics["total_packets"] == 2
    assert capture.statistics["queries"] == 1
    assert capture.statistics["responses"] == 1
    assert capture.statistics["normal_responses"] == 1