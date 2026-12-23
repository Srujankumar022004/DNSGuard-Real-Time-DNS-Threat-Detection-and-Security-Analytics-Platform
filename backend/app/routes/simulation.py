from copy import deepcopy
from typing import Literal

from fastapi import APIRouter
from pydantic import BaseModel

from backend.app.detection.rule_engine import DNSRuleEngine
from backend.app.detection.threat_score import ThreatScoringEngine


router = APIRouter(
    prefix="/api/simulation",
    tags=["DNS Security Simulation"]
)

TRUSTED_DEMO_DNS = "192.0.2.53"

rule_engine = DNSRuleEngine(
    trusted_dns=[TRUSTED_DEMO_DNS],
    low_ttl_threshold=1
)

scoring_engine = ThreatScoringEngine()


class SimulationRequest(BaseModel):

    scenario: Literal[
        "normal",
        "low_ttl",
        "suspicious_ip",
        "untrusted_dns",
        "unsolicited_response",
        "conflicting_answers",
        "combined_anomalies"
    ]


SCENARIOS = {
    "normal": "Normal DNS Response",
    "low_ttl": "Abnormally Low TTL",
    "suspicious_ip": "Suspicious Resolved IP",
    "untrusted_dns": "Untrusted DNS Server",
    "unsolicited_response": "Unsolicited DNS Response",
    "conflicting_answers": "Conflicting DNS Answers",
    "combined_anomalies": "Multiple DNS Anomalies"
}


BASE_PACKET = {
    "packet_type": "RESPONSE",
    "domain": "demo.example",
    "transaction_id": 1001,
    "source_ip": TRUSTED_DEMO_DNS,
    "destination_ip": "198.51.100.10",
    "answers": [
        {
            "ip": "203.0.113.20",
            "ttl": 300
        }
    ],
    "tracking": {
        "status": "MATCHED_RESPONSE",
        "latency_ms": 25
    },
    "response_code": 0
}


@router.get("/scenarios")
def get_scenarios():

    return {
        "mode": "SIMULATION",
        "scenarios": [
            {
                "id": key,
                "name": name
            }
            for key, name in SCENARIOS.items()
        ]
    }


@router.post("/run")
def run_simulation(request: SimulationRequest):

    packet = deepcopy(BASE_PACKET)

    scenario = request.scenario

    if scenario == "low_ttl":

        packet["answers"][0]["ttl"] = 0

    elif scenario == "suspicious_ip":

        packet["answers"][0]["ip"] = "127.0.0.1"

    elif scenario == "untrusted_dns":

        packet["source_ip"] = "192.0.2.99"

    elif scenario == "unsolicited_response":

        packet["tracking"]["status"] = (
            "UNMATCHED_RESPONSE"
        )

    elif scenario == "conflicting_answers":

        packet["tracking"]["status"] = (
            "CONFLICTING_RESPONSE"
        )

    elif scenario == "combined_anomalies":

        packet["source_ip"] = "192.0.2.99"

        packet["answers"][0]["ttl"] = 0

        packet["answers"][0]["ip"] = "127.0.0.1"

        packet["tracking"]["status"] = (
            "CONFLICTING_RESPONSE"
        )

    alerts = rule_engine.analyze(packet)

    assessment = scoring_engine.calculate(alerts)

    return {
        "status": "success",
        "mode": "SIMULATION",
        "scenario": scenario,
        "scenario_name": SCENARIOS[scenario],
        "packet_evidence": packet,
        "alerts": alerts,
        "assessment": assessment,
        "security_alert_generated": (
            assessment["threat_score"] > 0
        ),
        "notice": (
            "Synthetic DNS simulation. "
            "No network packets were transmitted."
        )
    }