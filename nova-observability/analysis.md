# Observability Analysis

When monitoring the `orders-service` application, we relied on both Prometheus metrics and OpenTelemetry distributed tracing to understand system performance and identify bottlenecks within the `/complex-operation` endpoint.

Initially, analyzing Prometheus metrics alone revealed a high latency issue. The `http_request_duration_seconds` histogram indicated that the P95 response time for `GET /complex-operation` was consistently exceeding 350 milliseconds. While these metrics successfully alerted us that a performance degradation was occurring on a specific route, they lacked the granular context required to pinpoint the exact root cause. Metrics told us *that* the endpoint was slow, but not *why* it was slow.

By incorporating OpenTelemetry distributed tracing and visualizing the traces in Jaeger, we gained immediate, deep visibility into the endpoint's execution flow. A single trace for the `/complex-operation` request displayed a clear parent-child span relationship, breaking down the total response time into its constituent functions. 

The trace revealed the following sequence:
1. `validateInput` took approximately 50ms.
2. `fetchDataFromCache` took approximately 100ms.
3. `computeHeavyResult` took approximately 200ms.

This detailed waterfall visualization made it instantly obvious that the `computeHeavyResult` function was the primary bottleneck, consuming the largest fraction of the total execution time. 

Ultimately, while metrics are crucial for identifying broad system trends and triggering high-level alerts, distributed tracing is indispensable for root cause analysis. Traces eliminated the guesswork by mapping the exact execution path, allowing us to quickly diagnose `computeHeavyResult` as the precise source of the latency issue and focus our optimization efforts efficiently.
