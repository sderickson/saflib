[**@saflib/new-workflows**](../../index.md)

---

# Variable: CANCELLED\_BY\_USER\_MESSAGE

> `const` **CANCELLED\_BY\_USER\_MESSAGE**: `"Cancelled by user"` = `"Cancelled by user"`

The exact step-failure message a user-initiated Stop produces — exported
so callers that need to tell "the user stopped this" apart from a
genuine step failure (e.g. the HTTP layer's `was_cancelled` on
`WorkflowRun`, see `map-run.ts`) can check for it without duplicating
the string.
