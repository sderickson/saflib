**@saflib/vue**

---

# ToolCallCard

Source: `components/ToolCallCard.vue`

## Props

| Name      | Type                                                                                                                                                                                                                                                                                                  | Default | Required | Description                                                |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | -------- | ---------------------------------------------------------- |
| name      | string                                                                                                                                                                                                                                                                                                | —       | yes      | —                                                          |
| input     | unknown                                                                                                                                                                                                                                                                                               | —       | yes      | —                                                          |
| resultLog | &#123; id: string; seq: number; run_id: string; step_index: number \| null; channel: "terminal" \| "agent" \| "tool" \| "agent-input"; level: "info" \| "warn" \| "error"; content: string; created_at: string; source_run_id: string \| null; source_step_index: number \| null; &#125; \| undefined | —       | no       | —                                                          |
| startedAt | string \| undefined                                                                                                                                                                                                                                                                                   | —       | no       | The `tool_use` row's `created_at` — when the call started. |
