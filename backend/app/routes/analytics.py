
from contextlib import closing

from fastapi import APIRouter, Query

from backend.app.services.database import get_connection


router = APIRouter(
    prefix="/api/analytics",
    tags=["Security Analytics"]
)


# 1. Security overview

@router.get("/overview")
def security_overview():

    with closing(get_connection()) as conn:

        row = conn.execute("""
            SELECT
                COUNT(*) AS total_events,

                COUNT(CASE
                    WHEN event = 'DNS_QUERY'
                    THEN 1 END) AS total_queries,

                COUNT(CASE
                    WHEN event = 'DNS_RESPONSE'
                    THEN 1 END) AS total_responses,

                COUNT(CASE
                    WHEN assessment_status = 'ASSESSED'
                    THEN 1 END) AS assessed_events,

                COUNT(CASE
                    WHEN assessment_status = 'ASSESSED'
                    AND threat_score > 0
                    THEN 1 END) AS suspicious_events,

                COUNT(CASE
                    WHEN risk_level = 'CRITICAL'
                    THEN 1 END) AS critical_events,

                COUNT(DISTINCT domain)
                    AS unique_domains,

                COALESCE(
                    ROUND(AVG(
                        CASE
                            WHEN assessment_status = 'ASSESSED'
                            THEN threat_score
                        END
                    ), 2), 0
                ) AS average_threat_score,

                COALESCE(MAX(threat_score), 0)
                    AS highest_threat_score

            FROM dns_events

            WHERE event IN (
                'DNS_QUERY',
                'DNS_RESPONSE'
            )
        """).fetchone()

    return {
        "status": "success",
        "overview": dict(row)
    }


# 2. Risk distribution

@router.get("/risk-distribution")
def risk_distribution():

    distribution = {
        "NORMAL": 0,
        "LOW": 0,
        "MEDIUM": 0,
        "HIGH": 0,
        "CRITICAL": 0,
        "NOT_ASSESSED": 0,
        "UNKNOWN": 0
    }

    with closing(get_connection()) as conn:

        rows = conn.execute("""
            SELECT
                risk_level,
                COUNT(*) AS count

            FROM dns_events

            WHERE event IN (
                'DNS_QUERY',
                'DNS_RESPONSE'
            )

            GROUP BY risk_level
        """).fetchall()

    for row in rows:

        risk = row["risk_level"]

        if risk in distribution:
            distribution[risk] += row["count"]
        else:
            distribution["UNKNOWN"] += row["count"]

    return {
        "status": "success",
        "distribution": distribution
    }


# 3. Top queried domains

@router.get("/top-domains")
def top_domains(
    limit: int = Query(default=10, ge=1, le=100)
):

    with closing(get_connection()) as conn:

        rows = conn.execute("""
            SELECT
                domain,
                COUNT(*) AS query_count

            FROM dns_events

            WHERE event = 'DNS_QUERY'
                AND domain IS NOT NULL
                AND domain != ''

            GROUP BY domain

            ORDER BY query_count DESC, domain ASC

            LIMIT ?
        """, (limit,)).fetchall()

    return {
        "status": "success",
        "domains": [dict(row) for row in rows]
    }


# 4. DNS activity timeline

@router.get("/timeline")
def activity_timeline(
    hours: int = Query(default=24, ge=1, le=168)
):

    with closing(get_connection()) as conn:

        rows = conn.execute("""
            SELECT

                strftime(
                    '%Y-%m-%dT%H:00:00Z',
                    timestamp
                ) AS time_bucket,

                COUNT(*) AS total_events,

                COUNT(CASE
                    WHEN event = 'DNS_QUERY'
                    THEN 1 END) AS queries,

                COUNT(CASE
                    WHEN event = 'DNS_RESPONSE'
                    THEN 1 END) AS responses,

                COUNT(CASE
                    WHEN assessment_status = 'ASSESSED'
                    AND threat_score > 0
                    THEN 1 END) AS threats

            FROM dns_events

            WHERE event IN (
                'DNS_QUERY',
                'DNS_RESPONSE'
            )

            AND datetime(timestamp) >=
                datetime('now', ?)

            GROUP BY time_bucket

            ORDER BY time_bucket ASC

        """, (f"-{hours} hours",)).fetchall()

    return {
        "status": "success",
        "hours": hours,
        "timeline": [dict(row) for row in rows]
    }


# 5. Suspicious DNS events

@router.get("/threats")
def security_threats(
    limit: int = Query(default=50, ge=1, le=1000)
):

    with closing(get_connection()) as conn:

        rows = conn.execute("""
            SELECT *

            FROM dns_events

            WHERE event = 'DNS_RESPONSE'
                AND assessment_status = 'ASSESSED'
                AND threat_score > 0

            ORDER BY threat_score DESC, id DESC

            LIMIT ?
        """, (limit,)).fetchall()

    threats = [dict(row) for row in rows]

    return {
        "status": "success",
        "returned_threats": len(threats),
        "threats": threats
    }
