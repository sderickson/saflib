[**@saflib/new-workflows**](../../index.md)

---

# Variable: runCommandStep

> `const` **runCommandStep**: [`StepFn`](../type-aliases/StepFn.md)\<[`CommandStepInput`](../interfaces/CommandStepInput.md)\>

Runs a shell command. Same mode policy as the old `CommandStepMachine`:
`dry`/`checklist` skip; `script` skips validation commands (typecheck/test)
unless `forceInScript`, and a failure there is a hard error (no retry);
`print` surfaces the failure as `awaiting_prompt` so the caller can retry
the same step externally; `run` lets the agent see the failure and retries
(up to 4 tries) if it reports it fixed something.
