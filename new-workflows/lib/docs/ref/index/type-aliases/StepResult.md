[**@saflib/new-workflows**](../../index.md)

---

# Type Alias: StepResult

> **StepResult** = \{ `result?`: `Record`\<`string`, `unknown`\>; `status`: `"success"`; \} \| \{ `errorPrompt?`: `string`; `message`: `string`; `status`: `"error"`; \} \| \{ `prompt`: `string`; `status`: `"awaiting_prompt"`; \} \| \{ `message`: `string`; `status`: `"awaiting_user"`; \} \| \{ `status`: `"done"`; \}

Result of running exactly one step. `lib` never inspects this to decide
whether to keep going — the caller does. See spec.md's "lib never
continues" decision.

## Union Members

### Type Literal

\{ `result?`: `Record`\<`string`, `unknown`\>; `status`: `"success"`; \}

---

### Type Literal

\{ `errorPrompt?`: `string`; `message`: `string`; `status`: `"error"`; \}

---

### Type Literal

\{ `prompt`: `string`; `status`: `"awaiting_prompt"`; \}

---

### Type Literal

\{ `message`: `string`; `status`: `"awaiting_user"`; \}

---

### Type Literal

\{ `status`: `"done"`; \}

No more steps to run — returned without executing anything.
