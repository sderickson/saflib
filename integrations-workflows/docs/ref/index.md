**@saflib/integrations-workflows**

---

# @saflib/integrations-workflows

## Variables

| Variable                                                                            | Description                                                                                                                                                                                                                                                                            |
| ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [AddCallWorkflowDefinition](variables/AddCallWorkflowDefinition.md)                 | Ported from `integrations/workflows/add-call.ts` — same templates, same prompts, same step order, running on the new sqlite-backed engine instead of XState.                                                                                                                           |
| [default](variables/default.md)                                                     | -                                                                                                                                                                                                                                                                                      |
| [InitIntegrationWorkflowDefinition](variables/InitIntegrationWorkflowDefinition.md) | Ported from `integrations/workflows/init-integration.ts` — scaffolds `{product}/service/integrations/{name}` from the base stub and weaves `configure{Name}()` into the composition root's `dependencies.ts` (`service/monolith`; `service/common` in products that haven't moved it). |
