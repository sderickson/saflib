**@saflib/vue**

---

# ScanCommitPanel

Source: `components/ScanCommitPanel.vue`

## Props

| Name       | Type                 | Default | Required | Description                                                       |
| ---------- | -------------------- | ------- | -------- | ----------------------------------------------------------------- |
| subdomain  | string               | —       | yes      | —                                                                 |
| commitHash | string               | —       | yes      | —                                                                 |
| requested  | boolean \| undefined | —       | no       | The page has asked for a scan that the job list doesn't show yet. |

## Emits

| Name | Payload | Description |
| ---- | ------- | ----------- |
| scan | []      | —           |
