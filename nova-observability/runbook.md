# Incident Response Runbook

## 1. Alert Meaning: High Error Rate (> 2%)
The `HighErrorRate` alert triggers when the ratio of HTTP 5xx errors to total HTTP requests exceeds 2% (0.02) over a 1-minute window. This indicates that a significant portion of user requests are failing, which severely impacts the user experience and service reliability. Immediate investigation is required.

## 2. Failure Modes

### A. Database connection pool exhaustion
* **Symptoms:** Spikes in 500 Internal Server Errors, increased latency on database-dependent endpoints, logs showing "Connection timeout" or "Pool exhausted" errors.
* **Diagnosis:** Check database connection metrics. If the number of active connections matches the maximum pool size, the pool is exhausted. Review traces in Jaeger to confirm database spans are taking excessively long or failing to start.

### B. External API timeouts
* **Symptoms:** Elevated 502/504 errors, long response times on specific integration endpoints, logs indicating network timeouts or upstream service unreachability.
* **Diagnosis:** Inspect OpenTelemetry traces in Jaeger to see if spans related to external API calls are hitting their timeout thresholds. Check external service status pages.

### C. Memory leak
* **Symptoms:** Gradual increase in memory usage over time, frequent garbage collection pauses causing latency spikes, eventually leading to OOM (Out Of Memory) crashes and 502 Bad Gateway errors.
* **Diagnosis:** Review memory utilization metrics in Grafana. If the memory footprint continuously grows without dropping after garbage collection, a leak is likely. Capture and analyze a heap dump.

## 3. Incident Response Steps

1. **Acknowledge:** Acknowledge the alert in Alertmanager or your incident management system to inform the team that someone is actively investigating.
2. **Assess:**
   * Open the Grafana "Nova Observability Dashboard".
   * Review the "Current Error Rate" and "Error Rate %" panels.
   * Check the application logs for recent 5xx error stack traces.
   * Open Jaeger and analyze traces for failed requests to pinpoint the exact failing component.
3. **Mitigate:** Apply a temporary fix to restore service (e.g., restart the service if it's an OOM issue, scale up replicas, implement rate limiting, or rollback a recent deployment).
4. **Resolve:** Identify the root cause using traces and logs, and deploy a permanent code or configuration fix.
5. **Post-mortem:** Document the incident, root cause, timeline, and action items to prevent recurrence.

## 4. Simulating Alerts
To verify that alerting is functioning correctly, you can intentionally generate a high volume of errors to trigger the `HighErrorRate` rule. 

Run the following command in your terminal:
```bash
for i in {1..50}; do curl http://localhost:3000/fail; done
```
Wait approximately 1 minute, and the alert will appear in the Alertmanager UI.
