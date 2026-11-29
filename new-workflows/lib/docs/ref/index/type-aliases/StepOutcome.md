[**@saflib/new-workflows**](../../index.md)

---

# Type Alias: StepOutcome

> **StepOutcome** = `Exclude`\<[`StepResult`](StepResult.md), \{ `status`: `"done"`; \}\>

What a single step primitive can return — `"done"` is engine-only (no more steps).
