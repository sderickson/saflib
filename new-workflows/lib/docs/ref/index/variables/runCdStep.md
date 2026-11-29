[**@saflib/new-workflows**](../../index.md)

---

# Variable: runCdStep

> `const` **runCdStep**: [`StepFn`](../type-aliases/StepFn.md)\<[`CdStepInput`](../interfaces/CdStepInput.md)\>

Updates the current working directory for subsequent steps. Synchronous,
no agent/stream interaction beyond a `tool`-channel status line — same
validation as the old `CdStepMachine` (`validateCdTarget`).
