
# DNSGuard AI 2027 — System Architecture

## 1. Architecture Overview

DNSGuard AI 2027 follows a modular architecture that separates
network packet capture, DNS processing, security detection,
threat scoring, data persistence, API services, and frontend
visualization.

Version: 1.1.0

## 2. High-Level Architecture

```mermaid
flowchart TD
    A[Authorized Network Traffic] --> B[Scapy Packet Capture]
    B --> C[DNS Packet Parser]
    C --> D[DNS Transaction Tracker]
    D --> E[Security Rule Engine]
    E --> F[Threat Scoring Engine]
    F --> G[SQLite Database]
    F --> H[JSON Event Logs]
    F --> I[Security Alert Logs]
    G --> J[FastAPI Backend]
    J --> K[React Dashboard]
    K --> L[Overview]
    K --> M[DNS Traffic Explorer]
    K --> N[Security Alerts Explorer]
    K --> O[Analytics]
    K --> P[Settings]
```

## 3. Architectural Layers

| Layer | Responsibility | Technology |
|-------|----------------|------------|
| Network | Capture DNS traffic | Scapy |
| Processing | Parse DNS packets | Python |
| Correlation | Match queries and responses | QueryTracker |
| Detection | Identify suspicious DNS behavior | DNSRuleEngine |
| Scoring | Calculate risk scores | ThreatScoringEngine |
| Persistence | Store DNS events and alerts | SQLite |
| Logging | Preserve structured evidence | JSONL |
| API | Expose monitoring data | FastAPI |
| Presentation | Display security analytics | React |
| Quality | Automated regression testing | Pytest |
| CI | Automated build and test workflow | GitHub Actions |

## 4. Backend Components

### Packet Capture

File: backend/app/detection/packet_capture.py

Responsibilities:

- Capture UDP DNS packets on port 53.
- Process packets through the detection pipeline.
- Maintain monitoring statistics.
- Persist DNS events and security alerts.
- Generate structured event and alert logs.

### DNS Parser

File: backend/app/detection/dns_parser.py

Extracts:

- Timestamp
- DNS transaction ID
- Domain name
- Query type and class
- Source and destination IP addresses
- Source and destination ports
- Packet type
- DNS response code
- A and AAAA records
- TTL values

### DNS Transaction Tracker

File: backend/app/detection/query_tracker.py

Correlates DNS queries and responses using transaction
identifiers, network endpoints, domain names, and query types.

Supported tracking states:

- QUERY_REGISTERED
- RETRANSMITTED_QUERY
- MATCHED_RESPONSE
- DUPLICATE_RESPONSE
- CONFLICTING_RESPONSE
- UNMATCHED_RESPONSE

The tracker uses bounded pending and completed transaction
caches to limit memory usage.

### Security Rule Engine

File: backend/app/detection/rule_engine.py

| Rule | Severity |
|------|----------|
| UNTRUSTED_DNS_SERVER | HIGH |
| UNSOLICITED_RESPONSE | HIGH |
| CONFLICTING_DNS_ANSWERS | CRITICAL |
| VERY_LOW_TTL | LOW |
| SUSPICIOUS_RESOLVED_IP | MEDIUM |
| ABNORMAL_DNS_LATENCY | INFO |

Latency-only findings are informational and do not
independently generate security alerts.

### Threat Scoring Engine

File: backend/app/detection/threat_score.py

| Severity | Weight |
|----------|--------|
| INFO | 0 |
| LOW | 10 |
| MEDIUM | 25 |
| HIGH | 35 |
| CRITICAL | 70 |

Duplicate findings for the same rule are consolidated.

A critical finding enforces a minimum score of 75.

The final score is capped at 100.

| Score Range | Risk Classification |
|-------------|---------------------|
| 0 | NORMAL |
| 1-24 | LOW |
| 25-49 | MEDIUM |
| 50-74 | HIGH |
| 75-100 | CRITICAL |

DNS queries are recorded as NOT_ASSESSED.

## 5. Database Architecture

Database engine: SQLite

Primary table: dns_events

| Field | Purpose |
|-------|---------|
| id | Unique event identifier |
| timestamp | Event timestamp |
| event | Event category |
| domain | DNS domain |
| transaction_id | DNS transaction identifier |
| client | Client address |
| server | DNS server address |
| answers | DNS response answers |
| ttl | Time-to-live values |
| reasons | Security findings |
| threat_score | Numerical risk score |
| risk_level | Risk classification |
| assessment_status | Assessment state |
| alerts | Structured security findings |
| packet_type | Query or response |
| source_ip | Packet source |
| destination_ip | Packet destination |
| response_code | DNS response status |

Event categories:

- DNS_QUERY
- DNS_RESPONSE
- DNS_ALERT

Security alerts are stored separately as DNS_ALERT records.

Analytics excludes these additional alert records from
packet totals to prevent duplicate counting.

## 6. DNS Processing Sequence

```mermaid
sequenceDiagram
    participant C as DNS Client
    participant S as DNS Server
    participant P as Packet Monitor
    participant T as Query Tracker
    participant R as Rule Engine
    participant E as Scoring Engine
    participant D as Database

    C->>S: DNS Query
    Note over P: Observe DNS query
    P->>T: Register transaction
    P->>D: Store DNS_QUERY

    S->>C: DNS Response
    Note over P: Observe DNS response
    P->>T: Correlate response
    T-->>P: Tracking status
    P->>R: Evaluate security rules
    R-->>P: Security findings
    P->>E: Calculate threat score
    E-->>P: Score and risk level
    P->>D: Store DNS_RESPONSE

    opt Positive threat score
        P->>D: Store DNS_ALERT
    end
```

## 7. REST API Architecture

The FastAPI backend provides endpoints for:

- Application health
- Database status
- DNS event retrieval
- Event creation
- Security alert retrieval
- Event statistics
- Analytics overview
- Risk distribution
- Top queried domains
- DNS activity timeline
- Suspicious DNS responses

Event and alert endpoints support pagination.

The API is configured for local development access.

## 8. Frontend Architecture

Framework: React with TypeScript

Supporting technologies:

- Vite
- Tailwind CSS
- Axios
- React Router
- Recharts
- Lucide React

Dashboard modules:

1. Overview
2. DNS Traffic Explorer
3. Security Alerts Explorer
4. Analytics
5. Settings

The frontend uses reusable dashboard components,
custom React hooks, typed API responses, and route-based
lazy loading.

The analytics hook periodically refreshes monitoring data.

## 9. Laboratory Network Architecture

```mermaid
flowchart TD
    A[VMware Workstation Host]
    A --> B[Windows 11 VM]
    A --> C[Kali Linux VM]
    B --> D[Laboratory Network]
    C --> D
    B --> E[VMware NAT Network]
    C --> E
    D --> F[192.168.50.0/24]
    E --> G[192.168.19.0/24]
```

Development laboratory configuration:

| Component | Address |
|-----------|---------|
| Windows laboratory interface | 192.168.50.10 |
| Kali laboratory interface | 192.168.50.20 |
| VMware NAT gateway | 192.168.19.2 |
| Backend API | 127.0.0.1:8000 |
| Frontend dashboard | 127.0.0.1:5173 |

These addresses are specific to the development environment.

Security experiments must remain within authorized
laboratory networks.

The dual-adapter configuration does not independently
guarantee complete network isolation.

## 10. Security and Privacy Design

- Configurable trusted DNS servers.
- Risk-based security classification.
- Structured security evidence.
- Bounded transaction tracking.
- Local application access.
- Exclusion of private databases and logs from Git.
- Dependency vulnerability auditing.
- Automated regression testing.

## 11. Performance Design

- Bounded transaction caches.
- Indexed SQLite event fields.
- Paginated API responses.
- Route-based frontend code splitting.
- Periodic dashboard refresh.
- Informational handling of latency-only anomalies.

The main frontend JavaScript bundle was reduced from
828.50 kB to 332.67 kB, approximately 59.85%.

This is a bundle-size measurement, not a measured
end-user loading-time improvement.

## 12. Current Architectural Limitations

- Rule-based detection rather than trained machine learning.
- UDP-focused live DNS capture.
- No encrypted DNS inspection.
- No full DNSSEC validation.
- No production authentication or role-based access control.
- No independently benchmarked detection accuracy.
- Potential false-positive and false-negative findings.
- No verified production-scale performance benchmark.

## 13. Future Architecture

Planned extensions include:

- Machine learning anomaly detection.
- Snort and SIEM integration.
- Threat intelligence enrichment.
- DNS-over-TCP monitoring.
- DNSSEC validation.
- Authentication and role-based access control.
- Containerized deployment.
- PostgreSQL persistence.
- Automated incident notifications.

---

DNSGuard AI 2027 — Architecture Documentation
