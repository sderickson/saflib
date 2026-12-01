[**@saflib/vue-workflows**](../../index.md)

---

# Variable: VueAddLibraryPageWorkflowDefinition

> `const` **VueAddLibraryPageWorkflowDefinition**: `WorkflowDefinition`\<`VueAddLibraryPageInput`, `VueAddLibraryPageContext`\>

Adds a page to a Vue library package (one made by `vue/init-library`, whose
pages other apps import): the public `pages/<Name>Async.vue` route
component, and `internal/pages/<Name>Page.vue` with its loader, strings and
test, the strings registered in the library's `strings.ts`. Run from the
library package. For a page in an SPA, use `vue/add-view`.
