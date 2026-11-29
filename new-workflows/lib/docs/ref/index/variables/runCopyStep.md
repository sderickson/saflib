[**@saflib/new-workflows**](../../index.md)

---

# Variable: runCopyStep

> `const` **runCopyStep**: [`StepFn`](../type-aliases/StepFn.md)\<[`CopyStepInput`](../interfaces/CopyStepInput.md)\>

Copies `templateFiles` into `targetDir`, resolving workflow-area markers and
running `lineReplace` — a mechanical port of the old CopyStepMachine's file
loop with the XState per-file states collapsed into a plain `for` loop.
