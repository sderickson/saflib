[**@saflib/review**](../../../index.md)

---

# Function: linkTestSubjects()

> **linkTestSubjects**(`tests`, `exports`): [`AnalyzedTestCase`](../../../facts/analyzed/interfaces/AnalyzedTestCase.md)[]

Soft-link each test case to an exported symbol by convention:

1. Suite title matches an export in an adjacent source file (strong).
2. Else suite title matches an export elsewhere in the same package (weaker).

Innermost matching suite wins. Leaves (`it` titles) are never used as subjects.

## Parameters

| Parameter | Type                                                                           |
| --------- | ------------------------------------------------------------------------------ |
| `tests`   | [`AnalyzedTestCase`](../../../facts/analyzed/interfaces/AnalyzedTestCase.md)[] |
| `exports` | [`AnalyzedExport`](../../../facts/analyzed/interfaces/AnalyzedExport.md)[]     |

## Returns

[`AnalyzedTestCase`](../../../facts/analyzed/interfaces/AnalyzedTestCase.md)[]
