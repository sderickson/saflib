[**@saflib/processes-workflows**](../index.md)

---

# Variable: SpecProjectWorkflowDefinition

> `const` **SpecProjectWorkflowDefinition**: `WorkflowDefinition`\<`SpecProjectInput`, `SpecProjectWorkflowContext`\>

Writes a product spec, pauses for review, then asks the agent to add
phase workflow YAML files in the same folder. Does not write a plan.md
or a project-named orchestrator — those sorted after the phases and
Play current plan would run them again.
