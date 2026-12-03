[**@saflib/express-workflows**](../../index.md)

---

# Variable: ExpressInitWorkflowDefinition

> `const` **ExpressInitWorkflowDefinition**: `WorkflowDefinition`\<`ExpressInitInput`, `OffshootInitContext`\>

Scaffolds `{product}/{name}/http` from the golden offshoot stub and mounts
its barrel router in the composition root (`service/monolith/http.ts`),
adding it to the monolith's dependencies. Run from the product root.
