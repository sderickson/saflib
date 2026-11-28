[**@saflib/openapi**](../../index.md)

---

# Variable: OPENAPI\_EXTENSION\_PUBLIC

> `const` **OPENAPI\_EXTENSION\_PUBLIC**: `"x-public"`

Operation extension marking an intentionally unauthenticated route. Access
is otherwise declared with OpenAPI `security` (not tags); plain
`security: []` is rejected so that going public is always explicit.
