**@saflib/ops-vue**

---

# DiagnosticsAsync

Self-test for the observability pipeline: probes raise a test error, a failing job and an audit event, then check each arrives where it should, without notifying anyone.

```ts
import DiagnosticsAsync from "@saflib/ops-vue/pages/DiagnosticsAsync.vue";
```

Source: `pages/DiagnosticsAsync.vue`

## Props

| Name  | Type                                                     | Default | Required | Description                                                                                  |
| ----- | -------------------------------------------------------- | ------- | -------- | -------------------------------------------------------------------------------------------- |
| links | Partial&lt;Record&lt;string, string&gt;&gt; \| undefined | —       | no       | Admin paths for where each probe's signal lands: issues, logs, jobs, audit, alerts, metrics. |
