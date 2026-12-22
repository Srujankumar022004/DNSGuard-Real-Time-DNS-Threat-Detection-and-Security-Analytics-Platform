
from ipaddress import ip_address

from backend.app.config import (
    TRUSTED_DNS_SERVERS,
    DNS_LATENCY_THRESHOLD_MS,
    DNS_LOW_TTL_THRESHOLD
)


class DNSRuleEngine:

    def __init__(
        self,
        trusted_dns=None,
        latency_threshold_ms=DNS_LATENCY_THRESHOLD_MS,
        low_ttl_threshold=DNS_LOW_TTL_THRESHOLD
    ):

        self.trusted_dns = {
            str(ip_address(server))
            for server in (
                TRUSTED_DNS_SERVERS
                if trusted_dns is None
                else trusted_dns
            )
        }

        self.latency_threshold_ms = latency_threshold_ms
        self.low_ttl_threshold = low_ttl_threshold

    def analyze(self, packet):

        alerts = []

        if packet.get("packet_type") != "RESPONSE":
            return alerts

        tracking = packet.get("tracking") or {}

        status = tracking.get("status")
        source_ip = packet.get("source_ip")
        domain = packet.get("domain")
        answers = packet.get("answers") or []

        try:
            normalized_source = str(ip_address(source_ip))
        except (ValueError, TypeError):
            normalized_source = source_ip

        def add_alert(rule, severity, message):

            alerts.append({
                "rule": rule,
                "severity": severity,
                "domain": domain,
                "source_ip": source_ip,
                "message": message
            })

        # Rule 1: Unexpected DNS server

        if normalized_source not in self.trusted_dns:

            add_alert(
                "UNTRUSTED_DNS_SERVER",
                "HIGH",
                "Response received from an unexpected DNS server."
            )

        # Rule 2: Unsolicited DNS response

        if status in {
            "UNMATCHED_RESPONSE",
            "UNSOLICITED_RESPONSE"
        }:

            add_alert(
                "UNSOLICITED_RESPONSE",
                "HIGH",
                "No corresponding DNS query was found."
            )

        # Rule 3: Conflicting DNS responses

        if status in {
            "CONFLICTING_RESPONSE",
            "CONFLICTING_ANSWERS"
        }:

            add_alert(
                "CONFLICTING_DNS_ANSWERS",
                "CRITICAL",
                "Conflicting responses for a DNS query."
            )

        # Rule 4: Suspicious DNS TTL

        for answer in answers:

            ttl = answer.get("ttl")

            if (
                isinstance(ttl, (int, float))
                and 0 <= ttl <= self.low_ttl_threshold
            ):

                add_alert(
                    "VERY_LOW_TTL",
                    "LOW",
                    f"Unusually low DNS TTL: {ttl}"
                )

        # Rule 5: Unusual resolved IP address

        for answer in answers:

            try:

                resolved_ip = ip_address(answer.get("ip"))

                if (
                    resolved_ip.is_loopback
                    or resolved_ip.is_unspecified
                    or resolved_ip.is_multicast
                ):

                    add_alert(
                        "SUSPICIOUS_RESOLVED_IP",
                        "MEDIUM",
                        f"Unusual DNS answer: {resolved_ip}"
                    )

            except (ValueError, TypeError):
                continue

        # Rule 6: DNS latency anomaly
        # Latency alone is not evidence of DNS spoofing.

        latency = tracking.get("latency_ms")

        if (
            isinstance(latency, (int, float))
            and latency > self.latency_threshold_ms
        ):

            add_alert(
                "ABNORMAL_DNS_LATENCY",
                "INFO",
                f"DNS response latency: {latency} ms"
            )

        return alerts
