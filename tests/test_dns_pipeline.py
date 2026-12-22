
import time

import pytest
from scapy.all import IP, UDP, DNS, DNSQR, DNSRR

from backend.app.detection.dns_parser import parse_dns_packet
from backend.app.detection.query_tracker import QueryTracker
from backend.app.detection.rule_engine import DNSRuleEngine
from backend.app.detection.threat_score import ThreatScoringEngine

@pytest.fixture
def tracker():
    return QueryTracker()

@pytest.fixture
def engine():
    return DNSRuleEngine(
        trusted_dns=["192.168.19.2"]
    )

@pytest.fixture
def scoring():
    return ThreatScoringEngine()

@pytest.fixture
def dns_packets():
    now = time.time()

    query = (
        IP(
            src="192.168.19.131",
            dst="192.168.19.2"
        )
        / UDP(sport=51000, dport=53)
        / DNS(
            id=12345,
            qr=0,
            rd=1,
            qd=DNSQR(qname="example.test")
        )
    )

    response = (
        IP(
            src="192.168.19.2",
            dst="192.168.19.131"
        )
        / UDP(sport=53, dport=51000)
        / DNS(
            id=12345,
            qr=1,
            rd=1,
            ra=1,
            qd=DNSQR(qname="example.test"),
            an=DNSRR(
                rrname="example.test",
                type="A",
                ttl=300,
                rdata="192.0.2.10"
            )
        )
    )

    query = IP(bytes(query))
    response = IP(bytes(response))

    query.time = now
    response.time = now + 0.025

    return query, response

def test_query_parser(dns_packets):
    query, _ = dns_packets
    result = parse_dns_packet(query)

    assert result is not None
    assert result["packet_type"] == "QUERY"
    assert result["domain"] == "example.test"
    assert result["transaction_id"] == 12345
    assert result["source_port"] == 51000
    assert result["destination_port"] == 53

def test_response_parser(dns_packets):
    _, response = dns_packets
    result = parse_dns_packet(response)

    assert result is not None
    assert result["packet_type"] == "RESPONSE"
    assert result["response_code"] == 0
    assert result["answers"][0]["ip"] == "192.0.2.10"
    assert result["answers"][0]["ttl"] == 300

def test_non_dns_packet():
    packet = IP() / UDP(sport=5000, dport=5001)

    assert parse_dns_packet(packet) is None

def test_query_registration(tracker, dns_packets):
    query, _ = dns_packets

    result = tracker.process(
        parse_dns_packet(query)
    )

    assert result["status"] == "QUERY_REGISTERED"

def test_retransmitted_query(tracker, dns_packets):
    query, _ = dns_packets
    parsed = parse_dns_packet(query)

    tracker.process(parsed)
    result = tracker.process(parsed)

    assert result["status"] == "RETRANSMITTED_QUERY"

def test_matched_response(tracker, dns_packets):
    query, response = dns_packets

    tracker.process(parse_dns_packet(query))
    result = tracker.process(
        parse_dns_packet(response)
    )

    assert result["status"] == "MATCHED_RESPONSE"
    assert result["latency_ms"] == pytest.approx(
        25, abs=1
    )

def test_duplicate_response(tracker, dns_packets):
    query, response = dns_packets

    tracker.process(parse_dns_packet(query))

    parsed = parse_dns_packet(response)

    tracker.process(parsed)
    result = tracker.process(parsed)

    assert result["status"] == "DUPLICATE_RESPONSE"

def test_conflicting_response(
    tracker, engine, scoring, dns_packets
):
    query, response = dns_packets

    tracker.process(parse_dns_packet(query))

    parsed = parse_dns_packet(response)
    tracker.process(parsed)

    conflicting = {
        **parsed,
        "answers": [
            {
                "ip": "192.0.2.99",
                "ttl": 300,
                "type": 1
            }
        ]
    }

    tracking = tracker.process(conflicting)

    assert tracking["status"] == "CONFLICTING_RESPONSE"

    alerts = engine.analyze({
        **conflicting,
        "tracking": tracking
    })

    assessment = scoring.calculate(alerts)

    assert assessment["threat_score"] == 75
    assert assessment["risk_level"] == "CRITICAL"

    assert any(
        alert["rule"] == "CONFLICTING_DNS_ANSWERS"
        for alert in alerts
    )

def test_unsolicited_response(
    tracker, engine, scoring, dns_packets
):
    _, response = dns_packets

    parsed = parse_dns_packet(response)
    tracking = tracker.process(parsed)

    assert tracking["status"] == "UNMATCHED_RESPONSE"

    alerts = engine.analyze({
        **parsed,
        "tracking": tracking
    })

    assessment = scoring.calculate(alerts)

    assert assessment["threat_score"] == 35
    assert assessment["risk_level"] == "MEDIUM"

def test_normal_pipeline(
    tracker, engine, scoring, dns_packets
):
    query, response = dns_packets

    tracker.process(parse_dns_packet(query))

    parsed = parse_dns_packet(response)
    tracking = tracker.process(parsed)

    alerts = engine.analyze({
        **parsed,
        "tracking": tracking
    })

    assessment = scoring.calculate(alerts)

    assert tracking["status"] == "MATCHED_RESPONSE"
    assert alerts == []
    assert assessment["threat_score"] == 0
    assert assessment["risk_level"] == "NORMAL"