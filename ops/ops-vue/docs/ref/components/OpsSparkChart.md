**@saflib/vue**

---

# OpsSparkChart

A metric over time from PromQL. Single-series queries render as an interactive sparkline (hover shows the time and value); anything else falls back to the server-rendered graph image, which stays the format for reports and agents.

Source: `components/OpsSparkChart.vue`

## Props

| Name   | Type                   | Default   | Required | Description |
| ------ | ---------------------- | --------- | -------- | ----------- |
| query  | string                 | —         | yes      | —           |
| title  | string                 | —         | yes      | —           |
| hours  | number \| undefined    | `24`      | no       | —           |
| unit   | SparkUnit \| undefined | `"count"` | no       | —           |
| width  | number \| undefined    | `420`     | no       | —           |
| height | number \| undefined    | `80`      | no       | —           |
