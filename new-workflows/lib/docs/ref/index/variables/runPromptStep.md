[**@saflib/new-workflows**](../../index.md)

---

# Variable: runPromptStep

> `const` **runPromptStep**: [`StepFn`](../type-aliases/StepFn.md)\<[`PromptStepInput`](../interfaces/PromptStepInput.md)\>

Prompts the agent (mode `run`) or hands the prompt to the caller (mode
`print`) to do an arbitrary task. `dry`/`checklist`/`script` skip
entirely — same short-circuit as the old `PromptStepMachine`.
