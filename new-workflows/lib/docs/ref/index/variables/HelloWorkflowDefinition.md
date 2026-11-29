[**@saflib/new-workflows**](../../index.md)

---

# Variable: HelloWorkflowDefinition

> `const` **HelloWorkflowDefinition**: [`WorkflowDefinition`](../interfaces/WorkflowDefinition.md)\<`HelloWorkflowInput`, `HelloWorkflowContext`\>

Minimal end-to-end example for dogfooding `new-workflows/cli`: copies one
template file into cwd, prompts the agent to look at it, then runs `npm
--version` as a real command. Not a real platform workflow — just enough
surface (copy, update, command) to exercise the CLI loop against a real
scratch directory.
