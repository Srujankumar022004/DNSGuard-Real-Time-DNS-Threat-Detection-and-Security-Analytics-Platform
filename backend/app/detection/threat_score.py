
from datetime import datetime, timezone
import json


class ThreatScoringEngine:

    SEVERITY_WEIGHTS = {
        "INFO": 0,
        "LOW": 10,
        "MEDIUM": 25,
        "HIGH": 35,
        "CRITICAL": 70
    }

    @staticmethod
    def classify_risk(score):

        if score >= 75:
            return "CRITICAL"

        if score >= 50:
            return "HIGH"

        if score >= 25:
            return "MEDIUM"

        if score > 0:
            return "LOW"

        return "NORMAL"

    @staticmethod
    def recommended_action(risk_level):

        actions = {
            "NORMAL": "Continue monitoring DNS traffic.",

            "LOW": "Record the anomaly for review.",

            "MEDIUM": "Investigate the suspicious DNS response.",

            "HIGH": "Prioritize investigation and verify DNS integrity.",

            "CRITICAL": "Generate an urgent alert and investigate immediately."
        }

        return actions.get(
            risk_level,
            "Manual investigation required."
        )

    def calculate(self, alerts):

        total_score = 0
        detected_rules = {}
        severity_counts = {
            "INFO": 0,
            "LOW": 0,
            "MEDIUM": 0,
            "HIGH": 0,
            "CRITICAL": 0
        }

        # Deduplicate alerts by rule.
        # Keep the highest severity for each rule.

        for alert in alerts:

            rule = alert.get("rule")

            severity = str(
                alert.get("severity", "INFO")
            ).upper()

            if not rule:
                continue

            if severity not in self.SEVERITY_WEIGHTS:
                continue

            weight = self.SEVERITY_WEIGHTS[severity]

            existing = detected_rules.get(rule)

            if existing is None or weight > existing["points"]:

                detected_rules[rule] = {
                    "rule": rule,
                    "severity": severity,
                    "points": weight
                }

        # Calculate the combined threat score.

        for rule_data in detected_rules.values():

            total_score += rule_data["points"]

            severity_counts[
                rule_data["severity"]
            ] += 1

        # Critical rules must receive critical priority.

        if severity_counts["CRITICAL"] > 0:
            total_score = max(total_score, 75)

        # Limit the score to 100.

        threat_score = min(total_score, 100)

        risk_level = self.classify_risk(
            threat_score
        )

        return {
            "timestamp": datetime.now(
                timezone.utc
            ).isoformat(),

            "threat_score": threat_score,

            "risk_level": risk_level,

            "alert_count": len(alerts),

            "unique_rule_count": len(detected_rules),

            "severity_counts": severity_counts,

            "triggered_rules": list(
                detected_rules.values()
            ),

            "recommended_action":
                self.recommended_action(risk_level)
        }


if __name__ == "__main__":

    engine = ThreatScoringEngine()

    test_cases = {
        "NORMAL TRAFFIC": [],

        "LOW RISK": [
            {
                "rule": "VERY_LOW_TTL",
                "severity": "LOW"
            }
        ],

        "MEDIUM RISK": [
            {
                "rule": "SUSPICIOUS_RESOLVED_IP",
                "severity": "MEDIUM"
            }
        ],

        "HIGH RISK": [
            {
                "rule": "UNTRUSTED_DNS_SERVER",
                "severity": "HIGH"
            },
            {
                "rule": "SUSPICIOUS_RESOLVED_IP",
                "severity": "MEDIUM"
            }
        ],

        "CRITICAL RISK": [
            {
                "rule": "UNTRUSTED_DNS_SERVER",
                "severity": "HIGH"
            },
            {
                "rule": "UNSOLICITED_RESPONSE",
                "severity": "HIGH"
            },
            {
                "rule": "VERY_LOW_TTL",
                "severity": "LOW"
            },
            {
                "rule": "SUSPICIOUS_RESOLVED_IP",
                "severity": "MEDIUM"
            }
        ]
    }

    print("=" * 55)
    print("DNSGuard AI 2027 - Threat Scoring Engine")
    print("=" * 55)

    for test_name, alerts in test_cases.items():

        result = engine.calculate(alerts)

        print(f"\nTEST: {test_name}")

        print(
            json.dumps(result, indent=4)
        )

    print("\nThreat scoring tests completed.")
