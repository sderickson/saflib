[**@saflib/workflows-workflows**](../index.md)

---

# Variable: AddWorkflowDefinition

> `const` **AddWorkflowDefinition**: `WorkflowDefinition`\<`AddWorkflowInput`, `AddWorkflowContext`\>

Adds a workflow to the `*-workflows` package it's run from: the workflow
file, its test, and an entry in the package's `index.ts` default export,
which is what the shared registry (`@saflib/new-workflows-cli/registry`)
reads.
