import sqlite3
import json

from contextlib import closing
from backend.app.config import DATABASE_PATH


def get_connection():
    conn = sqlite3.connect(
        str(DATABASE_PATH),
        timeout=10
    )
    conn.row_factory = sqlite3.Row
    return conn


def initialize_database():

    with closing(get_connection()) as conn:
        with conn:

            conn.executescript("""
                CREATE TABLE IF NOT EXISTS dns_events (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    timestamp TEXT NOT NULL,
                    event TEXT NOT NULL,
                    domain TEXT,
                    transaction_id INTEGER,
                    client TEXT,
                    server TEXT,
                    answers TEXT,
                    ttl TEXT,
                    reasons TEXT
                );

                CREATE INDEX IF NOT EXISTS idx_event
                ON dns_events(event);

                CREATE INDEX IF NOT EXISTS idx_domain
                ON dns_events(domain);

                CREATE INDEX IF NOT EXISTS idx_timestamp
                ON dns_events(timestamp);
            """)

            existing_columns = {
                row["name"]
                for row in conn.execute(
                    "PRAGMA table_info(dns_events)"
                )
            }

            new_columns = {
                "threat_score": "INTEGER",
                "risk_level": "TEXT",
                "assessment_status": "TEXT",
                "alerts": "TEXT",
                "packet_type": "TEXT",
                "source_ip": "TEXT",
                "destination_ip": "TEXT",
                "response_code": "INTEGER"
            }

            for name, data_type in new_columns.items():

                if name not in existing_columns:

                    conn.execute(
                        f"ALTER TABLE dns_events "
                        f"ADD COLUMN {name} {data_type}"
                    )

                    print(f"Added column: {name}")

            conn.execute("""
                CREATE INDEX IF NOT EXISTS idx_risk_level
                ON dns_events(risk_level)
            """)

            conn.execute("""
                CREATE INDEX IF NOT EXISTS idx_threat_score
                ON dns_events(threat_score)
            """)

    print("DNSGuard database initialized successfully.")
    print(f"Database location: {DATABASE_PATH}")


def insert_dns_event(data: dict):

    def serialize(value):

        if value is None or isinstance(value, str):
            return value

        return json.dumps(value)

    with closing(get_connection()) as conn:
        with conn:

            cursor = conn.execute(
                """
                INSERT INTO dns_events (
                    timestamp,
                    event,
                    domain,
                    transaction_id,
                    client,
                    server,
                    answers,
                    ttl,
                    reasons,
                    threat_score,
                    risk_level,
                    assessment_status,
                    alerts,
                    packet_type,
                    source_ip,
                    destination_ip,
                    response_code
                )
                VALUES (
                    ?, ?, ?, ?, ?, ?, ?, ?, ?,
                    ?, ?, ?, ?, ?, ?, ?, ?
                )
                """,
                (
                    data["timestamp"],
                    data["event"],
                    data.get("domain"),
                    data.get("transaction_id"),
                    data.get("client"),
                    data.get("server"),
                    serialize(data.get("answers")),
                    serialize(data.get("ttl")),
                    serialize(data.get("reasons")),
                    data.get("threat_score"),
                    data.get("risk_level"),
                    data.get("assessment_status"),
                    serialize(data.get("alerts")),
                    data.get("packet_type"),
                    data.get("source_ip"),
                    data.get("destination_ip"),
                    data.get("response_code")
                )
            )

            return cursor.lastrowid


if __name__ == "__main__":
    initialize_database()