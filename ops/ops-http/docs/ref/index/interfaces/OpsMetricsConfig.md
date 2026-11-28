[**@saflib/ops-http**](../../index.md)

---

# Interface: OpsMetricsConfig

Where an app's ops API sends PromQL: the host's prom-label-proxy, which
injects `saf_app=~"<app>|host"` into every selector (the `X-Saf-App`
header). Queries never go to Prometheus directly.

## Properties

### app

> **app**: `string`

This app's `saf_app` label (its scrape config sets it).

---

### proxyUrl?

> `optional` **proxyUrl?**: `string`

Default `PROM_LABEL_PROXY_URL`, else `http://prom-label-proxy:8080`.

---

### timeoutMs?

> `optional` **timeoutMs?**: `number`

Per-request timeout in ms (default 10s).
