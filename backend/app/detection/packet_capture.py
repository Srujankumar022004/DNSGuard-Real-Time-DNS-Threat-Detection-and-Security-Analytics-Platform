
import argparse
import logging
import json

from collections import Counter

from scapy.all import sniff, conf

from backend.app.config import (
    LOG_DIR,
    TRUSTED_DNS_SERVERS,
    DNS_LATENCY_THRESHOLD_MS,
    DNS_LOW_TTL_THRESHOLD,
    DNS_QUERY_TIMEOUT_SECONDS,
    DNS_MAX_TRACKED_QUERIES
)

from backend.app.detection.dns_parser import (
    parse_dns_packet
)

from backend.app.detection.query_tracker import (
    QueryTracker
)

from backend.app.detection.rule_engine import (
    DNSRuleEngine
)

from backend.app.detection.threat_score import (
    ThreatScoringEngine
)

from backend.app.services.database import (
    initialize_database,
    insert_dns_event
)

# ==========================================================
# LOGGING CONFIGURATION
# ==========================================================

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(message)s"
)

logger = logging.getLogger("DNSGuard")

# ==========================================================
# INITIALIZE DETECTION MODULES
# ==========================================================

tracker = QueryTracker(
    timeout=DNS_QUERY_TIMEOUT_SECONDS,
    max_entries=DNS_MAX_TRACKED_QUERIES
)

rule_engine = DNSRuleEngine(
    trusted_dns=TRUSTED_DNS_SERVERS,
    latency_threshold_ms=DNS_LATENCY_THRESHOLD_MS,
    low_ttl_threshold=DNS_LOW_TTL_THRESHOLD
)

scoring_engine = ThreatScoringEngine()

# ==========================================================
# LOG FILE CONFIGURATION
# ==========================================================

EVENT_LOG = LOG_DIR / "dns_events.jsonl"

ALERT_LOG = LOG_DIR / "security_alerts.jsonl"

# ==========================================================
# MONITORING STATISTICS
# ==========================================================

statistics = Counter({
    "total_packets": 0,
    "queries": 0,
    "responses": 0,
    "normal_responses": 0,
    "suspicious_responses": 0,
    "informational_responses": 0,
    "informational_findings": 0,
    "total_alerts": 0,
    "low_risk_responses": 0,
    "medium_risk_responses": 0,
    "high_risk_responses": 0,
    "critical_risk_responses": 0,
    "processing_errors": 0
})

# ==========================================================
# SAVE EVENTS TO JSONL LOG FILES
# ==========================================================

def save_event(file_path, event):

    file_path.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    with file_path.open(
        "a",
        encoding="utf-8"
    ) as file:

        file.write(
            json.dumps(
                event,
                ensure_ascii=False
            ) + "\n"
        )

# ==========================================================
# SAVE DNS EVENTS TO SQLITE DATABASE
# ==========================================================

def save_to_database(event):

    is_query = event["packet_type"] == "QUERY"

    answers = event.get("answers") or []

    alerts = event.get("alerts") or []

    threat_score = event.get("threat_score")

    data = {
        "timestamp": event["timestamp"],

        "event": (
            "DNS_QUERY"
            if is_query
            else "DNS_RESPONSE"
        ),

        "domain": event["domain"],

        "transaction_id": event["transaction_id"],

        "client": (
            event["source_ip"]
            if is_query
            else event["destination_ip"]
        ),

        "server": (
            event["destination_ip"]
            if is_query
            else event["source_ip"]
        ),

        "answers": [
            answer["ip"]
            for answer in answers
        ],

        "ttl": [
            answer["ttl"]
            for answer in answers
        ],

        "reasons": [],

        "threat_score": threat_score,

        "risk_level": event.get(
            "risk_level"
        ),

        "assessment_status": event.get(
            "assessment_status"
        ),

        "alerts": alerts,

        "packet_type": event.get(
            "packet_type"
        ),

        "source_ip": event.get(
            "source_ip"
        ),

        "destination_ip": event.get(
            "destination_ip"
        ),

        "response_code": event.get(
            "response_code"
        )
    }

    # Store the original DNS query or response.

    event_id = insert_dns_event(data)

    # Generate a separate security alert only when
    # the response has a positive threat score.
    #
    # Informational findings remain in the original
    # DNS response record.

    if not is_query and (threat_score or 0) > 0:

        alert_data = {
            **data,
            "event": "DNS_ALERT",
            "reasons": alerts
        }

        alert_id = insert_dns_event(alert_data)

        logger.info(
            "Security alert stored in SQLite | ID: %s",
            alert_id
        )

    logger.info(
        "DNS event stored in SQLite | ID: %s",
        event_id
    )

    return event_id

# ==========================================================
# PROCESS CAPTURED DNS PACKETS
# ==========================================================

def process_packet(packet):

    try:

        # --------------------------------------------------
        # STEP 1: PARSE DNS PACKET
        # --------------------------------------------------

        data = parse_dns_packet(packet)

        if data is None:
            return

        statistics["total_packets"] += 1

        # --------------------------------------------------
        # STEP 2: TRACK DNS TRANSACTION
        # --------------------------------------------------

        tracking = tracker.process(data)

        event = {
            **data,
            "tracking": tracking
        }

        # --------------------------------------------------
        # STEP 3: HANDLE DNS QUERIES
        # --------------------------------------------------

        if data["packet_type"] == "QUERY":

            statistics["queries"] += 1

            event["alerts"] = []

            event["assessment_status"] = "QUERY_ONLY"

            event["threat_score"] = None

            event["risk_level"] = "NOT_ASSESSED"

            print(
                json.dumps(event, indent=2),
                flush=True
            )

            save_event(EVENT_LOG, event)

            save_to_database(event)

            return

        # --------------------------------------------------
        # STEP 4: ANALYZE DNS RESPONSES
        # --------------------------------------------------

        statistics["responses"] += 1

        alerts = rule_engine.analyze(event)

        # Separate informational findings from
        # security-related findings.

        informational_alerts = [
            alert
            for alert in alerts
            if alert.get("severity", "").upper() == "INFO"
        ]

        security_alerts = [
            alert
            for alert in alerts
            if alert.get("severity", "").upper() != "INFO"
        ]

        # --------------------------------------------------
        # STEP 5: CALCULATE THREAT SCORE
        # --------------------------------------------------

        assessment = scoring_engine.calculate(alerts)

        threat_score = assessment["threat_score"]

        risk_level = assessment["risk_level"]

        event["alerts"] = alerts

        event["assessment_status"] = "ASSESSED"

        event["threat_score"] = threat_score

        event["risk_level"] = risk_level

        event["assessment"] = assessment

        # --------------------------------------------------
        # STEP 6: DISPLAY COMPLETE DNS EVENT
        # --------------------------------------------------

        print(
            json.dumps(event, indent=2),
            flush=True
        )

        # --------------------------------------------------
        # STEP 7: STORE DNS EVENT
        # --------------------------------------------------

        save_event(EVENT_LOG, event)

        save_to_database(event)

        # --------------------------------------------------
        # STEP 8: UPDATE INFORMATIONAL STATISTICS
        # --------------------------------------------------

        if informational_alerts:

            statistics["informational_responses"] += 1

            statistics["informational_findings"] += len(
                informational_alerts
            )

            for alert in informational_alerts:

                logger.info(
                    "[INFO] %s | Domain: %s | %s",
                    alert["rule"],
                    data["domain"],
                    alert["message"]
                )

        # --------------------------------------------------
        # STEP 9: GENERATE SECURITY ALERTS
        # --------------------------------------------------

        if threat_score > 0:

            statistics["suspicious_responses"] += 1

            statistics["total_alerts"] += len(
                security_alerts
            )

            # Update risk-level statistics.

            risk_counter = {
                "LOW": "low_risk_responses",
                "MEDIUM": "medium_risk_responses",
                "HIGH": "high_risk_responses",
                "CRITICAL": "critical_risk_responses"
            }

            counter_name = risk_counter.get(risk_level)

            if counter_name:

                statistics[counter_name] += 1

            # Choose appropriate logging severity.

            log_method = (
                logger.critical
                if risk_level == "CRITICAL"
                else logger.warning
            )

            log_method(
                "DNS ANOMALY | Domain: %s | "
                "Source: %s | Score: %s/100 | Risk: %s",
                data["domain"],
                data["source_ip"],
                threat_score,
                risk_level
            )

            # Display security-related findings.

            for alert in security_alerts:

                alert_log_method = (
                    logger.critical
                    if alert["severity"] == "CRITICAL"
                    else logger.warning
                )

                alert_log_method(
                    "[%s] %s - %s",
                    alert["severity"],
                    alert["rule"],
                    alert["message"]
                )

            # Save only positive-score responses
            # to the security alert log.

            save_event(ALERT_LOG, event)

        # --------------------------------------------------
        # STEP 10: HANDLE ZERO-SCORE RESPONSES
        # --------------------------------------------------

        else:

            statistics["normal_responses"] += 1

            if informational_alerts:

                logger.info(
                    "INFORMATIONAL | Domain: %s | "
                    "Score: 0/100 | Findings: %s",
                    data["domain"],
                    len(informational_alerts)
                )

            else:

                logger.info(
                    "NORMAL | Domain: %s | Score: 0/100",
                    data["domain"]
                )

    except Exception:

        statistics["processing_errors"] += 1

        logger.exception(
            "DNS packet processing failed"
        )

# ==========================================================
# DISPLAY MONITORING SUMMARY
# ==========================================================

def print_summary():

    print("\n" + "=" * 65)

    print("DNSGuard AI 2027 - Monitoring Summary")

    print("=" * 65)

    for name, value in statistics.items():

        print(
            f"{name.replace('_', ' ').title()}: {value}"
        )

    print("-" * 65)

    responses = statistics["responses"]

    assessed_responses = (
        statistics["normal_responses"]
        + statistics["suspicious_responses"]
    )

    suspicious_responses = statistics[
        "suspicious_responses"
    ]

    suspicious_rate = (
        suspicious_responses / assessed_responses * 100
        if assessed_responses > 0
        else 0.0
    )

    print(f"Observed Responses: {responses}")

    print(f"Assessed Responses: {assessed_responses}")

    print(
        f"Suspicious Response Rate: "
        f"{suspicious_rate:.2f}%"
    )

    print("-" * 65)

    print(f"DNS events log: {EVENT_LOG}")

    print(f"Security alerts log: {ALERT_LOG}")

    print("=" * 65)

# ==========================================================
# START DNS PACKET CAPTURE
# ==========================================================

def start_capture(interface):

    initialize_database()

    LOG_DIR.mkdir(
        parents=True,
        exist_ok=True
    )

    EVENT_LOG.touch(exist_ok=True)

    ALERT_LOG.touch(exist_ok=True)

    logger.info("=" * 65)

    logger.info("DNSGuard AI 2027 - Version 1.1")

    logger.info("Integrated DNS Security Monitoring Engine")

    logger.info("=" * 65)

    logger.info("DNS packet capture: ENABLED")

    logger.info("DNS parser: ENABLED")

    logger.info("DNS query tracker: ENABLED")

    logger.info("DNS rule engine: ENABLED")

    logger.info("Threat scoring: ENABLED")

    logger.info("SQLite database integration: ENABLED")

    logger.info("JSON event logging: ENABLED")

    logger.info("Security alert logging: ENABLED")

    logger.info("Informational anomaly logging: ENABLED")

    logger.info("Latency-only security alerts: DISABLED")

    logger.info(
        "Trusted DNS servers: %s",
        ", ".join(sorted(rule_engine.trusted_dns))
    )

    logger.info(
        "DNS latency threshold: %s ms",
        DNS_LATENCY_THRESHOLD_MS
    )

    logger.info(
        "Low TTL threshold: %s seconds",
        DNS_LOW_TTL_THRESHOLD
    )

    logger.info(
        "Query tracking timeout: %s seconds",
        DNS_QUERY_TIMEOUT_SECONDS
    )

    logger.info(
        "Maximum tracked queries: %s",
        DNS_MAX_TRACKED_QUERIES
    )

    logger.info(
        "Capture interface: %s",
        interface
    )

    logger.info("Capture filter: udp port 53")

    logger.info("Press Ctrl+C to stop monitoring")

    logger.info("=" * 65)

    try:

        sniff(
            iface=interface,
            filter="udp port 53",
            prn=process_packet,
            store=False
        )

    except KeyboardInterrupt:

        logger.info(
            "Monitoring interrupted by user"
        )

    except Exception:

        logger.exception(
            "Packet capture failed"
        )

        raise

    finally:

        logger.info(
            "DNS monitoring stopped"
        )

        print_summary()

# ==========================================================
# COMMAND-LINE INTERFACE
# ==========================================================

if __name__ == "__main__":

    parser = argparse.ArgumentParser(
        description=(
            "DNSGuard AI 2027 - "
            "DNS Security Monitoring Engine v1.1"
        )
    )

    parser.add_argument(
        "--interface",
        type=int,
        default=None,
        help="Network interface index"
    )

    args = parser.parse_args()

    interface = (
        conf.ifaces.dev_from_index(args.interface)
        if args.interface is not None
        else conf.iface
    )

    start_capture(interface)