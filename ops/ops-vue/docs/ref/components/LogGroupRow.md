**@saflib/vue**

---

# LogGroupRow

Source: `pages/LogGroupRow.vue`

## Props

| Name  | Type                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Default | Required | Description |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | -------- | ----------- |
| group | &#123; kind: string \| null; context_id: string \| null; line_id: number \| null; first_ts: string; last_ts: string; count: number; errors: number; warnings: number; user_id: string \| null; operation_name: string \| null; service_name: string \| null; request: &#123; method: string \| null; route: string \| null; status: number \| null; duration_ms: number \| null; internal: boolean; &#125; \| null; untrusted: &#123; first_message: string; &#125;; &#125; | —       | yes      | —           |
| live  | boolean \| undefined                                                                                                                                                                                                                                                                                                                                                                                                                                                        | —       | no       | —           |
