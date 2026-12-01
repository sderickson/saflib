[**@saflib/vue-workflows**](../index.md)

---

# add-static-site

## Variables

| Variable                                                                        | Description                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [AddStaticSiteWorkflowDefinition](variables/AddStaticSiteWorkflowDefinition.md) | Ported from `vue/workflows/add-static-site.ts` — same templates, same prompts, same step order, running on the new sqlite-backed engine instead of XState. Several sequential `copy` steps touch different destinations (static package dir, dev Caddy config, dev docker files, deploy Caddy/docker files) rather than a single copy step — that was already the old file's own shape. The deploy-guarded copy steps' old `skipIf`s become `stepSkipIf`. |

## References

### default

Renames and re-exports [AddStaticSiteWorkflowDefinition](variables/AddStaticSiteWorkflowDefinition.md)
