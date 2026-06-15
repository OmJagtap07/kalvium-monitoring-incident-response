# Nova Observability

Nova Observability is a comprehensive Node.js project designed to demonstrate production-grade monitoring, distributed tracing, and incident response. This project fulfills the requirements for the Kalvium "Monitoring and Incident Response" assignment.

It utilizes an Express application instrumented with OpenTelemetry for tracing and Prom-client for metrics. The infrastructure is entirely containerized and orchestrated using Docker Compose, integrating Jaeger, Prometheus, Grafana, and Alertmanager.

## Folder Structure

```text
nova-observability/
│
├── app.js
├── instrumentation.js
├── package.json
├── package-lock.json
├── Dockerfile
├── docker-compose.yml
├── .gitignore
├── README.md
├── analysis.md
├── runbook.md
│
├── prometheus/
│   ├── prometheus.yml
│   └── alert_rules.yml
│
├── alertmanager/
│   └── alertmanager.yml
│
└── grafana/
    ├── provisioning/
    │   ├── datasources/
    │   │   └── datasource.yml
    │   └── dashboards/
    │       └── dashboard_provider.yml
    └── dashboard.json
```

## Installation & Running the Stack

The entire stack is configured to run via Docker Compose.

1. Ensure Docker and Docker Compose are installed on your machine.
2. Clone this repository and navigate to the `nova-observability` directory.
3. Start the stack by running the following command:

```bash
docker-compose up --build
```

This command will build the Node.js application image and start all associated services (App, Jaeger, Prometheus, Grafana, and Alertmanager).

## Access URLs

Once the stack is up and running, you can access the various services using the following URLs:

* **App:** [http://localhost:3000](http://localhost:3000)
* **Jaeger UI:** [http://localhost:16686](http://localhost:16686)
* **Prometheus:** [http://localhost:9090](http://localhost:9090)
* **Grafana:** [http://localhost:3001](http://localhost:3001) *(No login required by default, or use admin/admin if prompted)*
* **Alertmanager:** [http://localhost:9093](http://localhost:9093)

## Usage Instructions

### How to Generate Metrics
Metrics are generated automatically on every request. You can view the raw exposed metrics at:
```bash
curl http://localhost:3000/metrics
```
To generate traffic and populate the Grafana dashboard:
```bash
# Generate successful requests
for i in {1..20}; do curl http://localhost:3000/; sleep 0.1; done
```

### How to Generate Traces
To generate distributed traces, hit the complex operation endpoint. OpenTelemetry will capture the request and send the traces to Jaeger.
```bash
curl http://localhost:3000/complex-operation
```
View the results in the Jaeger UI at `http://localhost:16686` under the `orders-service` service.

### How to Trigger Failures
You can trigger a simulated server error which will increment the 5xx error counter and log an error with a stack trace:
```bash
curl http://localhost:3000/fail
```

### How to Test Alerts
To trigger the `HighErrorRate` alert (configured to fire when the error rate exceeds 2% for 1 minute), run a loop of failing requests:
```bash
for i in {1..50}; do curl http://localhost:3000/fail; done
```
After approximately 1 minute, check Alertmanager (`http://localhost:9093`) to see the active alert.

## GitHub PR Instructions

1. Create a new repository on GitHub named `nova-observability`.
2. Initialize your local directory as a Git repository:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Complete observability stack"
   git branch -M main
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```
3. If collaborating, create a feature branch, make your changes, push the branch, and open a Pull Request against `main`.

## Video Walkthrough Checklist

When recording your video walkthrough, ensure you cover the following points:
- [ ] **Architecture:** Briefly explain the components (App, Jaeger, Prometheus, Grafana, Alertmanager) and how they connect.
- [ ] **Running the Stack:** Demonstrate starting the project using `docker-compose up --build`.
- [ ] **Metrics in Action:** Show the raw `/metrics` endpoint.
- [ ] **Grafana Dashboards:** Open Grafana (`localhost:3001`), show the "Nova Observability Dashboard", and explain the 4 panels.
- [ ] **Generating Traces:** Execute a request to `/complex-operation`.
- [ ] **Jaeger UI:** Open Jaeger (`localhost:16686`), find the trace for `/complex-operation`, and explain the parent-child span relationship and delays.
- [ ] **Triggering Alerts:** Run the loop of `/fail` requests.
- [ ] **Alertmanager Validation:** Show the triggered `HighErrorRate` alert in Alertmanager.
- [ ] **Runbook Discussion:** Briefly show `runbook.md` and explain how it helps incident response.
