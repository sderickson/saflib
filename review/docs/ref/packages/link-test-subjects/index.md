[**@saflib/review**](../../index.md)

---

# packages/link-test-subjects

## Type Aliases

| Type Alias                                             | Description |
| ------------------------------------------------------ | ----------- |
| [SubjectConfidence](type-aliases/SubjectConfidence.md) | -           |

## Functions

| Function                                                | Description                                                                                                                                                                                                       |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [adjacentSourcePaths](functions/adjacentSourcePaths.md) | Map `foo.test.ts` / `foo.spec.tsx` → candidate sibling implementation paths (`foo.ts`, `foo.tsx`, …). Returns [] when the path is not a conventional test file.                                                   |
| [linkTestSubjects](functions/linkTestSubjects.md)       | Soft-link each test case to an exported symbol by convention: 1. Suite title matches an export in an adjacent source file (strong). 2. Else suite title matches an export elsewhere in the same package (weaker). |
