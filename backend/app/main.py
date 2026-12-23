
from contextlib import asynccontextmanager, closing
from datetime import datetime, timezone

import sqlite3

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from backend.app.routes.analytics import router as analytics_router
from backend.app.routes.simulation import router as simulation_router
from backend.app.services.demo_data import seed_demo_data
from backend.app.middleware.rate_limit import (
    simulation_rate_limit
)

from backend.app.config import (
        APP_NAME,
            APP_VERSION,
                APP_MODE,
                    DEMO_MODE
                    )


from backend.app.services.database import (
    initialize_database,
    get_connection,
    insert_dns_event
)


# Application Lifecycle
@asynccontextmanager
async def lifespan(app: FastAPI):
    initialize_database()
    if DEMO_MODE:
        seed_demo_data()
    yield


# FastAPI Application
app = FastAPI(
    title=APP_NAME,
    version=APP_VERSION,
    description=(
        "DNS Spoofing Detection and Network "
        "Security Monitoring System"
    ),
    lifespan=lifespan
)


# Analytics Router
app.include_router(analytics_router)
app.include_router(simulation_router)
if DEMO_MODE:
    app.middleware("http")(simulation_rate_limit)


# Root Endpoint
@app.get("/")
def root():
    return {
        "project": "DNSGuard",
        "version": APP_VERSION,
        "status": "running",
        "message": "Welcome to DNSGuard Security API"
    }


# Health Check
@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "DNSGuard Backend",
        "mode": APP_MODE
    }


# Database Status
@app.get("/api/database/status")
def database_status():

    with closing(get_connection()) as conn:

        cursor = conn.execute(
            "SELECT COUNT(*) FROM dns_events"
        )

        total_events = cursor.fetchone()[0]

    return {
        "status": "connected",
        "database": "SQLite",
        "table": "dns_events",
        "total_events": total_events
    }


# DNS Events API with Pagination
@app.get("/api/events")
def get_dns_events(
    limit: int = 100,
    offset: int = 0
):

    if not 1 <= limit <= 1000 or offset < 0:
        raise HTTPException(
            status_code=422,
            detail="Invalid limit or offset"
        )

    with closing(get_connection()) as conn:

        conn.row_factory = sqlite3.Row

        conn.execute("BEGIN")

        total_events = conn.execute(
            "SELECT COUNT(*) FROM dns_events"
        ).fetchone()[0]

        cursor = conn.execute(
            """
            SELECT *
            FROM dns_events
            ORDER BY id DESC
            LIMIT ? OFFSET ?
            """,
            (limit, offset)
        )

        events = [
            dict(row)
            for row in cursor.fetchall()
        ]

    return {
        "status": "success",
        "total_events": total_events,
        "returned_events": len(events),
        "limit": limit,
        "offset": offset,
        "events": events
    }


# Security Alerts API with Pagination
@app.get("/api/alerts")
def get_security_alerts(
    limit: int = 100,
    offset: int = 0
):

    if not 1 <= limit <= 1000 or offset < 0:
        raise HTTPException(
            status_code=422,
            detail="Invalid limit or offset"
        )

    with closing(get_connection()) as conn:

        conn.row_factory = sqlite3.Row

        conn.execute("BEGIN")

        total_alerts = conn.execute(
            """
            SELECT COUNT(*)
            FROM dns_events
            WHERE event NOT IN (?, ?)
            """,
            (
                "DNS_QUERY",
                "DNS_RESPONSE"
            )
        ).fetchone()[0]

        cursor = conn.execute(
            """
            SELECT *
            FROM dns_events
            WHERE event NOT IN (?, ?)
            ORDER BY id DESC
            LIMIT ? OFFSET ?
            """,
            (
                "DNS_QUERY",
                "DNS_RESPONSE",
                limit,
                offset
            )
        )

        alerts = [
            dict(row)
            for row in cursor.fetchall()
        ]

    return {
        "status": "success",
        "total_alerts": total_alerts,
        "returned_alerts": len(alerts),
        "limit": limit,
        "offset": offset,
        "alerts": alerts
    }


# Dashboard Statistics
@app.get("/api/statistics")
def get_dashboard_statistics():

    with closing(get_connection()) as conn:

        total_events = conn.execute(
            "SELECT COUNT(*) FROM dns_events"
        ).fetchone()[0]

        total_queries = conn.execute(
            """
            SELECT COUNT(*)
            FROM dns_events
            WHERE event = 'DNS_QUERY'
            """
        ).fetchone()[0]

        total_responses = conn.execute(
            """
            SELECT COUNT(*)
            FROM dns_events
            WHERE event = 'DNS_RESPONSE'
            """
        ).fetchone()[0]

        total_alerts = conn.execute(
            """
            SELECT COUNT(*)
            FROM dns_events
            WHERE event NOT IN (
                'DNS_QUERY',
                'DNS_RESPONSE'
            )
            """
        ).fetchone()[0]

        unique_domains = conn.execute(
            """
            SELECT COUNT(DISTINCT domain)
            FROM dns_events
            """
        ).fetchone()[0]

    return {
        "status": "success",
        "total_events": total_events,
        "total_queries": total_queries,
        "total_responses": total_responses,
        "total_alerts": total_alerts,
        "unique_domains": unique_domains
    }


# DNS Event Validation Model
class DNSEvent(BaseModel):

    timestamp: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )

    event: str = Field(
        min_length=1,
        max_length=100
    )

    domain: str | None = None

    transaction_id: int | None = Field(
        default=None,
        ge=0,
        le=65535
    )

    client: str | None = None

    server: str | None = None

    answers: list[str] | str | None = None

    ttl: list[int] | int | str | None = None

    reasons: list[str] | str | None = None

    threat_score: int | None = Field(
        default=None,
        ge=0,
        le=100
    )

    risk_level: str | None = None

    assessment_status: str | None = None

    alerts: list[dict] | None = None

    packet_type: str | None = None

    source_ip: str | None = None

    destination_ip: str | None = None

    response_code: int | None = None


# Store DNS Event
@app.post("/api/events", status_code=201)
def create_dns_event(event: DNSEvent):

    if DEMO_MODE:
        raise HTTPException(
            status_code=403,
            detail=(
                "Direct DNS event submission is "
                "disabled in public demo mode."
            )
        )

    data = event.model_dump(mode="json")

    event_id = insert_dns_event(data)

    return {
        "status": "success",
        "message": "DNS event stored successfully",
        "event_id": event_id
    }
