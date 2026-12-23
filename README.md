
# DNSGuard — Real-Time DNS Threat Detection and Security Analytics Platform

### Real-Time DNS Spoofing Detection and Security Monitoring System

![Python](https://img.shields.io/badge/Python-3.12-blue)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688)
![React](https://img.shields.io/badge/React-Frontend-61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-Frontend-3178C6)
![SQLite](https://img.shields.io/badge/SQLite-Database-003B57)
![Tests](https://img.shields.io/badge/Tests-40%20Passed-brightgreen)
![Version](https://img.shields.io/badge/Version-1.1.0-blue)
[![DNSGuard CI](https://github.com/Srujankumar022004/DNSGuard-Real-Time-DNS-Threat-Detection-and-Security-Analytics-Platform/actions/workflows/ci.yml/badge.svg)](https://github.com/Srujankumar022004/DNSGuard-Real-Time-DNS-Threat-Detection-and-Security-Analytics-Platform/actions/workflows/ci.yml)



## Live Interactive Demo

[![Live Demo](https://img.shields.io/badge/Live_Demo-Online-brightgreen)](https://dnsguard-security.netlify.app)

| Resource | Link |
|---|---|
| Live Security Dashboard | [Launch DNSGuard](https://dnsguard-security.netlify.app) |
| Interactive Attack Simulation | [Run Simulations](https://dnsguard-security.netlify.app/simulation) |
| Backend API | [FastAPI Documentation](https://dnsguard-real-time-dns-threat-detection.onrender.com/docs) |

DNSGuard is publicly deployed using Netlify for the React frontend and Render for the FastAPI backend.

### Public Demo Features

- Interactive SOC-inspired security dashboard.
- Seven controlled DNS threat simulation scenarios.
- Rule-based threat scoring from 0 to 100.
- Security alerts and DNS packet evidence.
- Synthetic DNS traffic and analytics.
- Isolated demo database.
- API rate limiting and request validation.
- Protection against unauthorized event submission.

### Validation Results

- 51 automated regression tests passed locally.
- All seven cloud simulation scenarios passed.
- Public accessibility verified using an incognito browser.
- Cloud backend health verified.
- Unauthorized event submission rejected with HTTP 403.
- Invalid simulation scenarios rejected with HTTP 422.

**Note:** The public demo uses synthetic DNS data.
No real attack packets are transmitted.
Free cloud hosting may experience cold-start delays.

## Project Overview

DNSGuard is a cybersecurity monitoring prototype designed to
identify suspicious DNS activity through real-time packet analysis,
DNS transaction correlation, rule-based anomaly detection, and
risk-based threat scoring.

The system provides a SOC-inspired monitoring dashboard that enables
users to investigate DNS traffic, analyze security alerts, monitor
threat distributions, and review DNS packet evidence.

The project demonstrates practical cybersecurity, network security,
full-stack development, software testing, and DevSecOps skills.

## Key Features

- Real-time DNS packet capture using Scapy
- DNS query and response parsing
- DNS transaction correlation
- Trusted DNS server validation
- Unsolicited DNS response detection
- Conflicting DNS answer detection
- Abnormally low TTL detection
- Suspicious resolved IP detection
- DNS latency monitoring
- Risk-based threat scoring from 0 to 100
- Security alert generation
- SQLite event persistence
- Structured JSON event and security logging
- FastAPI REST API
- Interactive React security dashboard
- DNS traffic search, filtering, and pagination
- Individual security alert investigation
- Automatic dashboard data refresh
- Automated regression testing
- GitHub Actions CI configuration
- Dependency vulnerability auditing
- Route-based frontend code splitting

## System Architecture

```mermaid
flowchart TD
    A[Network DNS Traffic] --> B[Scapy Packet Capture]
    B --> C[DNS Packet Parser]
    C --> D[DNS Query Tracker]
    D --> E[Security Rule Engine]
    E --> F[Threat Scoring Engine]
    F --> G[SQLite Database]
    F --> H[JSON Event Logs]
    F --> I[Security Alert Logs]
    G --> J[FastAPI REST API]
    J --> K[React SOC Dashboard]
    K --> L[DNS Traffic Explorer]
    K --> M[Security Alerts Explorer]
    K --> N[Security Analytics]
```

## Technology Stack

| Category | Technologies |
|----------|-------------|
| Programming | Python, TypeScript |
| Packet Analysis | Scapy, Wireshark |
| Backend | FastAPI, Uvicorn, Pydantic |
| Frontend | React, Vite, Tailwind CSS |
| Visualization | Recharts |
| Database | SQLite |
| API Communication | Axios, REST APIs |
| Testing | Pytest, HTTPX2 |
| Version Control | Git, GitHub |
| CI | GitHub Actions |
| Security Auditing | pip-audit, npm audit |
| Virtualization | VMware Workstation |
| Lab Environment | Windows 11, Kali Linux |

## Detection Methodology

The detection pipeline evaluates DNS responses using
configurable security rules.

| Detection Rule | Severity |
|----------------|----------|
| Untrusted DNS server | HIGH |
| Unsolicited DNS response | HIGH |
| Conflicting DNS answers | CRITICAL |
| Very low TTL | LOW |
| Suspicious resolved IP | MEDIUM |
| Abnormal DNS latency | INFO |

Latency-only findings are retained for investigation but do not
independently generate security alerts.

## Threat Scoring

The system assigns a numerical threat score between 0 and 100
based on detected security anomalies.

| Score | Risk Level |
|-------|------------|
| 0 | NORMAL |
| 1-24 | LOW |
| 25-49 | MEDIUM |
| 50-74 | HIGH |
| 75-100 | CRITICAL |

DNS queries are recorded as NOT_ASSESSED because threat scoring
is primarily applied to DNS responses.

## Project Structure

```text
DNSGuard/
├── .github/
│   └── workflows/
│       └── ci.yml
├── backend/
│   └── app/
│       ├── detection/
│       │   ├── dns_parser.py
│       │   ├── packet_capture.py
│       │   ├── query_tracker.py
│       │   ├── rule_engine.py
│       │   └── threat_score.py
│       ├── routes/
│       │   └── analytics.py
│       ├── services/
│       │   └── database.py
│       ├── config.py
│       └── main.py
├── frontend/
│   ├── src/
│   ├── package.json
│   └── vite.config.ts
├── tests/
│   ├── test_api.py
│   ├── test_database.py
│   ├── test_detection.py
│   └── test_dns_pipeline.py
├── docs/
│   ├── screenshots/
│   ├── ARCHITECTURE.md
│   └── TESTING.md
├── .gitignore
├── requirements.txt
├── requirements-dev.txt
└── README.md
```

## Installation and Setup

### Prerequisites

- Python 3.12
- Node.js 26
- npm
- Git
- Npcap for live packet capture on Windows
- Appropriate packet capture permissions
- VMware Workstation and Kali Linux for optional lab testing

### 1. Python Environment

From the project root in Windows PowerShell:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

### 2. Configure Trusted DNS Servers

Set the trusted DNS server to match your authorized network.

Example for the development lab:

```powershell
$env:DNSGUARD_TRUSTED_DNS="192.168.19.2"
```

The example address is environment-specific and should be
changed when deploying in another network.

### 3. Start the Backend

```powershell
.\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
```

API documentation:

http://127.0.0.1:8000/docs

### 4. Start the Frontend

Open a separate terminal:

```powershell
cd frontend
npm ci
npm run dev
```

Dashboard:

http://127.0.0.1:5173

### 5. Identify Network Interfaces

Open an elevated PowerShell terminal in the project root:

```powershell
.\.venv\Scripts\python.exe -c "from scapy.all import conf; conf.ifaces.show()"
```

### 6. Start DNS Monitoring

Select the appropriate authorized network interface.

```powershell
.\.venv\Scripts\python.exe -m backend.app.detection.packet_capture --interface 4
```

Interface 4 is an example from the development environment.
Replace it with the correct interface index for your system.

Set the trusted DNS environment variable in the capture
terminal before starting the monitor.

## REST API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/health | Backend health |
| GET | /api/database/status | Database status |
| GET | /api/events | DNS event records |
| POST | /api/events | Create event record |
| GET | /api/alerts | Security alerts |
| GET | /api/statistics | Event statistics |
| GET | /api/analytics/overview | Security overview |
| GET | /api/analytics/risk-distribution | Risk distribution |
| GET | /api/analytics/top-domains | Frequently queried domains |
| GET | /api/analytics/timeline | DNS activity timeline |
| GET | /api/analytics/threats | Suspicious DNS responses |

## Security Dashboard

The dashboard provides five main sections:

- Overview
- DNS Traffic
- Security Alerts
- Analytics
- Settings

Users can investigate suspicious DNS responses, examine
transaction details, inspect detected rules, and review
structured packet evidence.

## Testing and Validation

The project includes 40 automated regression tests.

| Test Category | Tests Passed |
|---------------|-------------|
| REST API | 13 |
| Database and Logging | 7 |
| Detection Engine | 10 |
| DNS Processing Pipeline | 10 |
| Total | 40 |

Run the tests:

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\.venv\Scripts\python.exe -m pytest tests -v
```

Latest verified local test result:

- 40 tests passed
- 0 test failures
- 0 reported test warnings
- Execution time: 15.33 seconds

Testing includes synthetic DNS packets, transaction
correlation, temporary SQLite databases, JSON logging,
threat scoring, and REST API validation.

Controlled VMware lab testing also verified detection
of responses from an untrusted DNS server.

## Dependency Security

Dependency validation was performed using:

- npm audit
- npm audit --omit=dev
- pip check
- pip-audit

The latest local audits reported no known vulnerabilities
in the audited dependency sets.

These results do not constitute a complete application
security assessment.

## Frontend Performance Optimization

Route-based lazy loading was implemented using React.lazy
and Suspense.

| Metric | Before | After |
|--------|--------|-------|
| Main JavaScript bundle | 828.50 kB | 332.67 kB |
| Main bundle reduction | - | 59.85% |

The optimized production build separates application pages
and shared visualization components into smaller chunks.

The reported reduction applies to the main JavaScript
bundle, not the total application download size.

## Continuous Integration

The GitHub Actions workflow is configured to perform:

- Python environment setup
- Backend dependency installation
- Automated regression testing
- Test report artifact generation
- Node.js environment setup
- Frontend dependency installation
- ESLint validation
- TypeScript compilation
- Production build artifact generation

Local and GitHub Actions CI validation passed successfully, including automated backend regression tests, frontend linting, TypeScript compilation, production build verification, and artifact uploads. The CI workflow uses Node.js 24-compatible GitHub Actions.

## Current Limitations

- Detection currently uses rule-based threat scoring,
  not a trained machine learning model.
- Live capture currently focuses on UDP-based DNS traffic.
- Encrypted DNS traffic is not inspected.
- Full DNSSEC validation is not implemented.
- Legitimate DNS behavior may trigger security findings.
- Real-world detection accuracy has not been benchmarked.
- The current prototype is intended for local monitoring
  and authorized laboratory environments.
- Production authentication and access control require
  further implementation.

## Future Enhancements

- Machine learning-based DNS anomaly detection
- DNS-over-TCP monitoring
- DNSSEC validation
- SIEM integration with Wazuh, Splunk, and ELK
- Snort IDS integration
- Threat intelligence integration
- Role-based access control
- Docker-based deployment
- PostgreSQL integration
- Security report export
- Email and webhook notifications
- Cloud-based security monitoring

## Ethical Usage

This project is intended for educational, defensive
cybersecurity, and authorized network monitoring purposes.

Only capture and analyze network traffic on systems and
networks for which you have explicit authorization.

Captured DNS records, logs, databases, and packet captures
must not be publicly shared without appropriate review
and sanitization.


## Dashboard Screenshots

### 1. Security Overview

![Security Overview](docs/screenshots/01-overview.png)

### 2. DNS Traffic Explorer

![DNS Traffic Explorer](docs/screenshots/02-dns-traffic.png)

### 3. DNS Event Details

![DNS Event Details](docs/screenshots/03-event-details.png)

### 4. Security Alerts Explorer

![Security Alerts](docs/screenshots/04-security-alerts.png)

### 5. Threat Investigation

![Threat Investigation](docs/screenshots/05-threat-investigation.png)

### 6. Security Analytics

![Security Analytics](docs/screenshots/06-analytics.png)

### 7. Settings

![Settings](docs/screenshots/07-settings.png)


## Documentation

- [System Architecture](docs/ARCHITECTURE.md)
- [Testing Documentation](docs/TESTING.md)

## Author

Lingabathini Srujan Kumar

B.Tech - Computer Science and Network Engineering

Interests: Cybersecurity, SOC Operations, Network Security,
Security Engineering, and Full-Stack Development.

---

DNSGuard | Version 1.1.0