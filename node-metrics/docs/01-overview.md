# Overview

`node-metrics` provides **development-only** tooling for inspecting in-process Prometheus metrics. Production services still expose `/metrics` for Prometheus/Grafana; this suite parses that text format in memory and serves it through an admin HTTP route.

Core runtime metrics collection lives in [`@saflib/node`](../../node/docs/01-overview.md) (`collectSystemMetrics`, subsystem histograms). This suite is the dev viewer layer on top.

## What this suite provides

- **`node-metrics-spec`** — OpenAPI contract for the metrics snapshot admin route
- **`node-metrics-http`** — Express router and Prometheus text parser (`parsePromText`, `createMetricsRouter`)

## Integration

When the repo follows [base/product/service/http](../../base/product/docs/01-overview.md), the HTTP app mounts `createMetricsRouter()` in development, serving `/admin/metrics/snapshot`. To browse this process's metrics in the admin, use the Metrics → This process tab (`ProcessMetricsAsync` from [`@saflib/ops-vue`](../../ops/docs/01-overview.md)), which reads them through the ops API in any environment.

No external observability stack or cloud keys are required for local development — metrics stay in the running Node process until scraped by this tooling or by production Prometheus.
