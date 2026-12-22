
# DNSGuard AI 2027 — Testing and Validation

## 1. Testing Overview

DNSGuard AI 2027 uses automated regression testing,
integration testing, synthetic DNS packet validation,
controlled laboratory testing, and dependency auditing.

Testing focuses on functional correctness, security rule
behavior, data persistence, API reliability, and frontend
build quality.

## 2. Test Environment

| Component | Version or Technology |
|-----------|-----------------------|
| Operating System | Windows 11 |
| Python | 3.12.10 |
| Pytest | 9.2.0 |
| Scapy | 2.8.0 |
| FastAPI | 0.165.2 |
| HTTPX2 | 2.18.1 |
| Node.js | 26.14.0 |
| npm | 11.21.3 |
| Virtualization | VMware Workstation |
| Laboratory System | Kali Linux |

## 3. Automated Test Results

Latest verified local regression test execution:

| Test Suite | Total | Passed | Failed |
|------------|-------|--------|--------|
| API Tests | 13 | 13 | 0 |
| Database Tests | 7 | 7 | 0 |
| Detection Tests | 10 | 10 | 0 |
| DNS Pipeline Tests | 10 | 10 | 0 |
| Total | 40 | 40 | 0 |

Summary:

- Total tests: 40
- Passed: 40
- Failed: 0
- Test pass rate: 100%
- Reported warnings: 0
- Execution time: 15.33 seconds

The test pass rate represents the implemented regression
suite and must not be interpreted as DNS spoofing
detection accuracy.

## 4. Detection Engine Test Cases

| Scenario | Expected Score | Expected Risk | Result |
|----------|----------------|---------------|--------|
| Normal response | 0 | NORMAL | PASS |
| Latency-only anomaly | 0 | NORMAL | PASS |
| Very low TTL | 10 | LOW | PASS |
| Untrusted DNS server | 35 | MEDIUM | PASS |
| Unsolicited response | 35 | MEDIUM | PASS |
| Multiple security anomalies | 60 | HIGH | PASS |
| Conflicting DNS response | 75 | CRITICAL | PASS |
| Query rule exclusion | 0 | NORMAL | PASS |
| Normal IPv6 answer | 0 | NORMAL | PASS |
| Latency combined with untrusted server | 35 | MEDIUM | PASS |

The query exclusion test evaluates the standalone rule
and scoring components. The complete monitoring pipeline
records DNS queries as NOT_ASSESSED.

## 5. DNS Pipeline Testing

| Test | Result |
|------|--------|
| DNS query parsing | PASS |
| DNS response parsing | PASS |
| Non-DNS packet exclusion | PASS |
| Query registration | PASS |
| Retransmitted query detection | PASS |
| Matched response correlation | PASS |
| Duplicate response detection | PASS |
| Conflicting response detection | PASS |
| Unsolicited response detection | PASS |
| Normal end-to-end pipeline | PASS |

Synthetic Scapy packets are used to validate DNS processing
without transmitting malicious packets over external networks.

## 6. Database and Logging Testing

| Test | Result |
|------|--------|
| Database initialization | PASS |
| Query persistence | PASS |
| Normal response persistence | PASS |
| Latency-only alert suppression | PASS |
| Critical alert persistence | PASS |
| JSON event logging | PASS |
| Processing error validation | PASS |

Temporary SQLite databases and temporary log files
are used during automated tests.

Production monitoring records are not required for
the regression suite.

## 7. REST API Testing

| Test | Result |
|------|--------|
| Health check | PASS |
| DNS event retrieval | PASS |
| Event pagination | PASS |
| Invalid limit validation | PASS |
| Negative offset validation | PASS |
| Security alert retrieval | PASS |
| Alert pagination | PASS |
| Analytics overview | PASS |
| Duplicate alert exclusion | PASS |
| Risk distribution | PASS |
| Top domains | PASS |
| Threat retrieval | PASS |
| Empty database handling | PASS |

## 8. Laboratory Validation

A controlled VMware laboratory was configured using
Windows 11 and Kali Linux.

The Windows system monitored DNS traffic while the
Kali system hosted a temporary laboratory DNS resolver.

Observed results included:

- Successful communication between laboratory VMs.
- Successful DNS query and response capture.
- Detection of responses from an untrusted DNS server.
- Detection of zero-TTL DNS answers.
- Security alert generation.
- SQLite persistence.
- Dashboard alert visualization.
- Individual DNS event investigation.

A laboratory response containing both an untrusted DNS
server finding and a zero-TTL finding produced a threat
score of 45 and a MEDIUM risk classification.

This experiment validates untrusted-resolver detection.
It does not independently demonstrate successful
interception of a legitimate DNS transaction.

Conflicting-response detection was validated separately
using synthetic packet tests.

## 9. Dependency Validation

| Check | Result |
|-------|--------|
| npm audit | No reported vulnerabilities |
| npm audit --omit=dev | No reported vulnerabilities |
| pip check | No broken requirements |
| pip-audit | No known vulnerabilities found |
| Clean environment dependency installation | PASS |
| HTTPX2 migration | PASS |

These results reflect the audited dependency versions
at the time of testing.

They do not guarantee complete application security.

## 10. Frontend Quality Validation

| Validation | Result |
|------------|--------|
| ESLint | PASS |
| TypeScript compilation | PASS |
| Vite production build | PASS |
| Route-based code splitting | Implemented |
| Large chunk warning after optimization | Not reported |

Main JavaScript bundle:

- Before optimization: 828.50 kB
- After optimization: 332.67 kB
- Reduction: approximately 59.85%

Full browser regression testing after optimization
remains a separate validation activity.

## 11. Running Automated Tests

From the project root in Windows PowerShell:

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\.venv\Scripts\python.exe -m pytest tests -v
```

Generate a machine-readable test report:

```powershell
.\.venv\Scripts\python.exe -m pytest tests -v --junitxml=test-results.xml
```

## 12. Running Frontend Validation

```powershell
cd frontend
npm ci
npm run lint
npm run build
npm audit
```

## 13. Running Python Dependency Audits

Use a separate development or auditing environment:

```powershell
python -m pip install pip-audit
python -m pip_audit -r requirements-dev.txt
```

## 14. Continuous Integration

The GitHub Actions workflow contains two jobs:

- Python Backend Tests
- React Frontend Build

The workflow is configured to execute backend tests,
frontend linting, production compilation, and artifact
generation.

Local YAML syntax and workflow step-structure validation
have passed.

Remote GitHub Actions execution remains pending.

## 15. Future Testing Improvements

- Browser automation with Playwright.
- API authentication and authorization testing.
- API input validation expansion.
- DNS-over-TCP testing.
- High-volume DNS traffic benchmarking.
- Long-duration monitoring tests.
- Memory and CPU profiling.
- False-positive and false-negative measurement.
- Detection precision, recall, and F1-score evaluation.
- Independent security assessment.

## 16. Conclusion

DNSGuard AI 2027 successfully passed all 40 implemented
automated regression tests in the local test environment.

The current results demonstrate functional correctness
within the tested scenarios and support its use as an
educational cybersecurity portfolio prototype.

Further validation is required before production deployment.

---

DNSGuard AI 2027 — Testing Documentation
