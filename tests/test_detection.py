
import pytest

from backend.app.detection.rule_engine import DNSRuleEngine
from backend.app.detection.threat_score import ThreatScoringEngine

@pytest.fixture
def engine():
    return DNSRuleEngine(
        trusted_dns=["192.168.19.2"],
        latency_threshold_ms=2000,
        low_ttl_threshold=1,
    )

@pytest.fixture
def scoring():
    return ThreatScoringEngine()

@pytest.fixture
def normal_packet():
    return {
        "packet_type": "RESPONSE",
        "source_ip": "192.168.19.2",
        "destination_ip": "192.168.19.131",
        "domain": "example.test",
        "transaction_id": 12345,
        "response_code": 0,
        "answers": [
            {
                "ip": "192.0.2.10",
                "ttl": 300,
                "type": 1,
            }
        ],
        "tracking": {
            "status": "MATCHED_RESPONSE",
            "latency_ms": 25,
        },
    }

@pytest.mark.parametrize(
    "changes,expected_rules,expected_score,expected_risk",
    [
        pytest.param(
            {},
            set(),
            0,
            "NORMAL",
            id="normal-response",
        ),
        pytest.param(
            {
                "tracking": {
                    "status": "MATCHED_RESPONSE",
                    "latency_ms": 2500,
                }
            },
            {"ABNORMAL_DNS_LATENCY"},
            0,
            "NORMAL",
            id="latency-only-suppression",
        ),
        pytest.param(
            {
                "answers": [
                    {
                        "ip": "192.0.2.10",
                        "ttl": 0,
                        "type": 1,
                    }
                ]
            },
            {"VERY_LOW_TTL"},
            10,
            "LOW",
            id="low-ttl",
        ),
        pytest.param(
            {"source_ip": "192.168.50.20"},
            {"UNTRUSTED_DNS_SERVER"},
            35,
            "MEDIUM",
            id="untrusted-server",
        ),
        pytest.param(
            {
                "tracking": {
                    "status": "UNMATCHED_RESPONSE"
                }
            },
            {"UNSOLICITED_RESPONSE"},
            35,
            "MEDIUM",
            id="unsolicited-response",
        ),
        pytest.param(
            {
                "source_ip": "192.168.50.20",
                "answers": [
                    {
                        "ip": "127.0.0.1",
                        "ttl": 300,
                        "type": 1,
                    }
                ],
            },
            {
                "UNTRUSTED_DNS_SERVER",
                "SUSPICIOUS_RESOLVED_IP",
            },
            60,
            "HIGH",
            id="multiple-security-anomalies",
        ),
        pytest.param(
            {
                "tracking": {
                    "status": "CONFLICTING_RESPONSE"
                }
            },
            {"CONFLICTING_DNS_ANSWERS"},
            75,
            "CRITICAL",
            id="conflicting-response",
        ),
        pytest.param(
            {"packet_type": "QUERY"},
            set(),
            0,
            "NORMAL",
            id="query-rule-exclusion",
        ),
        pytest.param(
            {
                "answers": [
                    {
                        "ip": "2001:db8::10",
                        "ttl": 300,
                        "type": 28,
                    }
                ]
            },
            set(),
            0,
            "NORMAL",
            id="ipv6-response",
        ),
        pytest.param(
            {
                "source_ip": "192.168.50.20",
                "tracking": {
                    "status": "MATCHED_RESPONSE",
                    "latency_ms": 2500,
                },
            },
            {
                "UNTRUSTED_DNS_SERVER",
                "ABNORMAL_DNS_LATENCY",
            },
            35,
            "MEDIUM",
            id="combined-latency-and-threat",
        ),
    ],
)
def test_detection(
    engine,
    scoring,
    normal_packet,
    changes,
    expected_rules,
    expected_score,
    expected_risk,
):
    packet = {**normal_packet, **changes}

    alerts = engine.analyze(packet)
    assessment = scoring.calculate(alerts)

    actual_rules = {
        alert["rule"] for alert in alerts
    }

    assert actual_rules == expected_rules
    assert assessment["threat_score"] == expected_score
    assert assessment["risk_level"] == expected_risk

    for alert in alerts:
        if alert["rule"] == "ABNORMAL_DNS_LATENCY":
            assert alert["severity"] == "INFO"