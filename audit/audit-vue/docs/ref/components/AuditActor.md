**@saflib/vue**

---

# AuditActor

Source: `pages/audit-log/AuditActor.vue`

## Props

| Name | Type                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Default | Required | Description |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | -------- | ----------- |
| row  | Pick&lt;&#123; id: string; ts: string; prev_hash: string; row_hash: string; schema_version: number; source: "http" \| "cron" \| "kratos" \| "system" \| "webhook"; actor_user_id?: string \| null \| undefined; on_behalf_of_user_id?: string \| null \| undefined; auth_method?: string \| null \| undefined; request_id?: string \| null \| undefined; client_ip?: string \| null \| undefined; event_type: string; resource_type?: string \| null \| undefined; resource_id?: string \| null \| undefined; outcome: string; git_commit_root: string; git_commit_saflib: string; env: string; details?: &#123; [key: string]: unknown; &#125; \| null \| undefined; &#125;, "source" \| "actor_user_id" \| "auth_method" \| "on_behalf_of_user_id"&gt; | —       | yes      | —           |
