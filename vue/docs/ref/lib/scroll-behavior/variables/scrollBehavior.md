[**@saflib/vue**](../../../index.md)

---

# Variable: scrollBehavior

> `const` **scrollBehavior**: `RouterScrollBehavior`

Scroll behavior for SAF SPAs. Pass to `createRouter({ scrollBehavior })`.

- Back/forward: restores the saved position, waiting for content to load.
- Hash links: scrolls to the element.
- Query-only changes on the same path (filters, tabs): leaves scroll alone.
- Everything else: scrolls to the top.
