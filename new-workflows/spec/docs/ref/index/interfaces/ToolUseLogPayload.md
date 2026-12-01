[**@saflib/new-workflows-spec**](../../index.md)

---

# Interface: ToolUseLogPayload

Structured content for `channel: "agent"` log entries backing a tool
call — used instead of the plain `---------- LABEL ----------` text so
the frontend can pair a `tool_use` with its later `tool_result` (by
`id`/`tool_use_id`) into one collapsible card, rather than rendering two
unrelated-looking log lines. Other block kinds (text, thinking) keep the
plain-text format — see `@saflib/new-workflows` `claude-agent.ts`.

Lives in the spec package so the SPA can import it without pulling the
Node-only workflow engine barrel (minimatch, git, copy steps, …).

## Properties

### id

> **id**: `string`

---

### input

> **input**: `unknown`

---

### kind

> **kind**: `"tool_use"`

---

### name

> **name**: `string`
