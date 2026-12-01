[**@saflib/vue-workflows**](../index.md)

---

# index

## Variables

| Variable                                                                                | Description                                                                                                                                                                                                                                                                                                                                                    |
| --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [default](variables/default.md)                                                         | -                                                                                                                                                                                                                                                                                                                                                              |
| [InitVueLibraryWorkflowDefinition](variables/InitVueLibraryWorkflowDefinition.md)       | A Vue library: pages and components other apps import, laid out the way SAF libraries are (no barrel; public folders exported by glob; everything else under `internal/`; its copy translatable through a strings aggregate).                                                                                                                                  |
| [VueAddLibraryPageWorkflowDefinition](variables/VueAddLibraryPageWorkflowDefinition.md) | Adds a page to a Vue library package (one made by `vue/init-library`, whose pages other apps import): the public `pages/<Name>Async.vue` route component, and `internal/pages/<Name>Page.vue` with its loader, strings and test, the strings registered in the library's `strings.ts`. Run from the library package. For a page in an SPA, use `vue/add-view`. |

## References

### AddE2eTestWorkflowDefinition

Re-exports [AddE2eTestWorkflowDefinition](../add-e2e-test/variables/AddE2eTestWorkflowDefinition.md)

---

### AddSpaPageWorkflowDefinition

Re-exports [AddSpaPageWorkflowDefinition](../add-view/variables/AddSpaPageWorkflowDefinition.md)

---

### AddSpaViewWorkflowDefinition

Re-exports [AddSpaViewWorkflowDefinition](../add-view/variables/AddSpaViewWorkflowDefinition.md)

---

### AddSpaWorkflowDefinition

Re-exports [AddSpaWorkflowDefinition](../add-spa/variables/AddSpaWorkflowDefinition.md)

---

### AddStaticSiteWorkflowDefinition

Re-exports [AddStaticSiteWorkflowDefinition](../add-static-site/variables/AddStaticSiteWorkflowDefinition.md)
