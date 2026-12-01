[**@saflib/integrations-workflows**](../index.md)

---

# Variable: InitIntegrationWorkflowDefinition

> `const` **InitIntegrationWorkflowDefinition**: `WorkflowDefinition`\<`InitIntegrationInput`, `InitIntegrationContext`\>

Ported from `integrations/workflows/init-integration.ts` — scaffolds
`{product}/service/integrations/{name}` from the base stub and weaves
`configure{Name}()` into the composition root's `dependencies.ts`
(`service/monolith`; `service/common` in products that haven't moved it).

Call from the monorepo root with a full product-relative path (do not
`cd` into `service/common` first).
