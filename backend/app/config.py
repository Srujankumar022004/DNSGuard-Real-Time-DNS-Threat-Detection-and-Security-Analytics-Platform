import os
from pathlib import Path
from ipaddress import ip_address


# Project root directory

BASE_DIR = Path(__file__).resolve().parents[2]


# Application configuration

APP_NAME = "DNSGuard API"
APP_VERSION = "1.1.0"


# Application operating mode

APP_MODE = os.getenv(
    "DNSGUARD_MODE",
    "local"
).strip().lower()

if APP_MODE not in {"local", "demo"}:
    raise ValueError(
        "DNSGUARD_MODE must be local or demo"
    )

DEMO_MODE = APP_MODE == "demo"


# Database configuration

DATABASE_DIR = BASE_DIR / "database"

DATABASE_PATH = DATABASE_DIR / (
    "dnsguard_demo.db"
    if DEMO_MODE
    else "dnsguard.db"
)


# Logs configuration

LOG_DIR = BASE_DIR / "logs"


# Reports configuration

REPORTS_DIR = BASE_DIR / "reports"


# DNS security configuration

TRUSTED_DNS_SERVERS = frozenset(
    str(ip_address(server.strip()))
    for server in os.getenv(
        "DNSGUARD_TRUSTED_DNS",
        "192.168.19.2"
    ).split(",")
    if server.strip()
)

if not TRUSTED_DNS_SERVERS:
    raise ValueError(
        "At least one trusted DNS server is required"
    )


# DNS anomaly thresholds

DNS_LATENCY_THRESHOLD_MS = 2000

DNS_LOW_TTL_THRESHOLD = 1


# DNS query tracking configuration

DNS_QUERY_TIMEOUT_SECONDS = 30

DNS_MAX_TRACKED_QUERIES = 10000


# Create required directories

DATABASE_DIR.mkdir(parents=True, exist_ok=True)
LOG_DIR.mkdir(parents=True, exist_ok=True)
REPORTS_DIR.mkdir(parents=True, exist_ok=True)