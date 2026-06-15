const express = require('express');
const winston = require('winston');
const { v4: uuidv4 } = require('uuid');
const client = require('prom-client');
const { trace, context } = require('@opentelemetry/api');

const app = express();
const port = process.env.PORT || 3000;

// Set up structured JSON logging using Winston
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console()
  ]
});

// Setup Prometheus metrics
const collectDefaultMetrics = client.collectDefaultMetrics;
collectDefaultMetrics();

const httpRequestsTotal = new client.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code']
});

const httpRequestDurationSeconds = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10]
});

const httpErrorsTotal = new client.Counter({
  name: 'http_errors_total',
  help: 'Total number of HTTP errors',
  labelNames: ['error_type']
});

// Middleware for metrics and logging
app.use((req, res, next) => {
  const start = process.hrtime();
  req.id = uuidv4();

  res.on('finish', () => {
    const elapsed = process.hrtime(start);
    const responseTimeMs = (elapsed[0] * 1000) + (elapsed[1] / 1000000);
    const durationSeconds = responseTimeMs / 1000;

    const route = req.route ? req.route.path : req.path;

    httpRequestsTotal.inc({ method: req.method, route: route, status_code: res.statusCode });
    httpRequestDurationSeconds.observe({ method: req.method, route: route, status_code: res.statusCode }, durationSeconds);

    if (res.statusCode >= 400 && res.statusCode < 500) {
      httpErrorsTotal.inc({ error_type: '4xx' });
    } else if (res.statusCode >= 500) {
      httpErrorsTotal.inc({ error_type: '5xx' });
    }

    logger.info('Incoming request', {
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      responseTimeMs: responseTimeMs,
      timestamp: new Date().toISOString(),
      requestId: req.id
    });
  });

  next();
});

// Delay helper
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Complex Operation Functions
async function validateInput(reqQuery, parentCtx) {
  const tracer = trace.getTracer('orders-service-tracer');
  const span = tracer.startSpan('validateInput', undefined, parentCtx);
  try {
    await delay(50); // ~50ms delay
    return true;
  } finally {
    span.end();
  }
}

async function fetchDataFromCache(key, parentCtx) {
  const tracer = trace.getTracer('orders-service-tracer');
  const span = tracer.startSpan('fetchDataFromCache', undefined, parentCtx);
  try {
    await delay(100); // ~100ms delay
    return { data: 'cached-data' };
  } finally {
    span.end();
  }
}

async function computeHeavyResult(data, parentCtx) {
  const tracer = trace.getTracer('orders-service-tracer');
  const span = tracer.startSpan('computeHeavyResult', undefined, parentCtx);
  try {
    await delay(200); // ~200ms delay
    return 'computed-result';
  } finally {
    span.end();
  }
}

// Routes
app.get('/', (req, res) => {
  res.json({ message: "Nova Observability Service Running" });
});

app.get('/metrics', async (req, res) => {
  try {
    res.set('Content-Type', client.register.contentType);
    res.end(await client.register.metrics());
  } catch (ex) {
    res.status(500).end(ex);
  }
});

app.get('/fail', (req, res) => {
  const err = new Error("Simulated failure");
  logger.error(err.message, {
    stack: err.stack,
    requestId: req.id,
    timestamp: new Date().toISOString()
  });
  res.status(500).json({ error: "Internal Server Error" });
});

app.get('/complex-operation', async (req, res) => {
  const tracer = trace.getTracer('orders-service-tracer');
  const parentSpan = tracer.startSpan('GET /complex-operation', undefined, context.active());
  const parentCtx = trace.setSpan(context.active(), parentSpan);

  try {
    await validateInput(req.query, parentCtx);
    const cacheData = await fetchDataFromCache('test-key', parentCtx);
    const result = await computeHeavyResult(cacheData, parentCtx);

    res.json({ success: true, result });
  } catch (error) {
    logger.error('Error in complex operation', {
      message: error.message,
      stack: error.stack,
      requestId: req.id,
      timestamp: new Date().toISOString()
    });
    res.status(500).json({ success: false, error: 'Operation failed' });
  } finally {
    parentSpan.end();
  }
});

app.listen(port, () => {
  logger.info(`Server started on port ${port}`, {
    timestamp: new Date().toISOString()
  });
});
