[**@saflib/new-workflows**](../../index.md)

---

# Variable: runNpmScriptStep

> `const` **runNpmScriptStep**: [`StepFn`](../type-aliases/StepFn.md)\<[`NpmScriptStepInput`](../interfaces/NpmScriptStepInput.md)\>

Runs `npm run <script> -w <workspace>`, delegating execution to
`runCommandStep`. Validates the workspace/script exist first, in every
mode (same policy as the old `NpmScriptStepMachine`).
