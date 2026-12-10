[**@saflib/sdk-workflows**](../../index.md)

---

# Variable: AddSdkQueryWorkflowDefinition

> `const` **AddSdkQueryWorkflowDefinition**: `WorkflowDefinition`\<`AddQueryInput`, `AddQueryContext`\>

Adds a query at `requests/<group>/<op>.ts`. It takes its route's name: when
the spec beside the package has the group, `routes/<group>/<op>.yaml` must
exist, or the run stops naming the group's routes.
