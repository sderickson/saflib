[**@saflib/new-workflows**](../../index.md)

---

# Variable: runUpdateStep

> `const` **runUpdateStep**: [`StepFn`](../type-aliases/StepFn.md)\<[`UpdateStepInput`](../interfaces/UpdateStepInput.md)\>

Prompts the agent to update a file the copy step produced, then blocks on
TODO markers until they're resolved (or 3 tries are exhausted) — same
behavior as the old `UpdateStepMachine`.
