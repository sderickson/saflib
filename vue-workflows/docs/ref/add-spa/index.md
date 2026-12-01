[**@saflib/vue-workflows**](../index.md)

---

# add-spa

## Variables

| Variable                                                          | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [AddSpaWorkflowDefinition](variables/AddSpaWorkflowDefinition.md) | Ported from `vue/workflows/add-spa.ts` — same templates, same prompts, same step order, running on the new sqlite-backed engine instead of XState. Several sequential `copy` steps touch different destinations (SPA package dir, dev Caddy config, deploy Caddy config) rather than a single copy step — that was already the old file's own shape, not a new pattern introduced by this port. The deploy-guarded copy step's old `skipIf` becomes `stepSkipIf`. |

## References

### default

Renames and re-exports [AddSpaWorkflowDefinition](variables/AddSpaWorkflowDefinition.md)
