from contextlib import closing
from datetime import datetime, timezone, timedelta

from backend.app.config import DEMO_MODE

from backend.app.services.database import (
    get_connection,
    insert_dns_event
)

from backend.app.routes.simulation import (
    SimulationRequest,
    run_simulation
)


def seed_demo_data():

    if not DEMO_MODE:
        return

    with closing(get_connection()) as conn:

        count = conn.execute(
            "SELECT COUNT(*) FROM dns_events"
        ).fetchone()[0]

    if count > 0:
        return

    scenarios = (
        ["normal"] * 80
        + ["low_ttl"] * 5
        + ["suspicious_ip"] * 5
        + ["untrusted_dns"] * 4
        + ["unsolicited_response"] * 3
        + ["conflicting_answers"] * 2
        + ["combined_anomalies"]
    )

    domains = [
        "portal.example",
        "mail.example",
        "api.example",
        "cloud.example",
        "secure.example"
    ]

    now = datetime.now(timezone.utc)

    for index, scenario in enumerate(scenarios):

        result = run_simulation(
            SimulationRequest(scenario=scenario)
        )

        packet = result["packet_evidence"]
        assessment = result["assessment"]

        domain = domains[index % len(domains)]

        timestamp = (
            now - timedelta(
                minutes=len(scenarios) - index
            )
        ).isoformat()

        transaction_id = 1000 + index

        alerts = [
            {**alert, "domain": domain}
            for alert in result["alerts"]
        ]

        if scenario != "unsolicited_response":

            insert_dns_event({
                "timestamp": timestamp,
                "event": "DNS_QUERY",
                "domain": domain,
                "transaction_id": transaction_id,
                "client": packet["destination_ip"],
                "server": packet["source_ip"],
                "packet_type": "QUERY",
                "source_ip": packet["destination_ip"],
                "destination_ip": packet["source_ip"],
                "assessment_status": "NOT_ASSESSED"
            })

        event = {
            "timestamp": timestamp,
            "event": "DNS_RESPONSE",
            "domain": domain,
            "transaction_id": transaction_id,
            "client": packet["destination_ip"],
            "server": packet["source_ip"],
            "answers": [
                answer["ip"]
                for answer in packet["answers"]
            ],
            "ttl": [
                answer["ttl"]
                for answer in packet["answers"]
            ],
            "reasons": [
                alert["rule"]
                for alert in alerts
            ],
            "threat_score": assessment["threat_score"],
            "risk_level": assessment["risk_level"],
            "assessment_status": "ASSESSED",
            "alerts": alerts,
            "packet_type": "RESPONSE",
            "source_ip": packet["source_ip"],
            "destination_ip": packet["destination_ip"],
            "response_code": packet["response_code"]
        }

        insert_dns_event(event)

        if assessment["threat_score"] > 0:

            insert_dns_event({
                **event,
                "event": "DNS_ALERT"
            })

    print("Synthetic DNSGuard demo data created.")
