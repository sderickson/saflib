[**@saflib/openapi**](../../index.md)

---

# Variable: OPENAPI\_TAG\_CSRF\_EXEMPT

> `const` **OPENAPI\_TAG\_CSRF\_EXEMPT**: `"csrf-exempt"`

OpenAPI operation tags that change runtime behavior.

Grouping / package tags are not allowed — package membership is enough.
Middleware and jobs must import these constants (no bare string literals).

File-system scanners for route YAML live in `./operation-tags-files.ts` so
this module stays safe to import from browser-reachable barrels.
