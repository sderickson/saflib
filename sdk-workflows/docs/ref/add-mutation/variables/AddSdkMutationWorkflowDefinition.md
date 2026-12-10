[**@saflib/sdk-workflows**](../../index.md)

---

# Variable: AddSdkMutationWorkflowDefinition

> `const` **AddSdkMutationWorkflowDefinition**: `WorkflowDefinition`\<`AddMutationInput`, `AddMutationContext`\>

Adds a mutation at `requests/<group>/<op>.ts`. It takes its route's name:
when the spec beside the package has the group, `routes/<group>/<op>.yaml`
must exist, or the run stops naming the group's routes.
