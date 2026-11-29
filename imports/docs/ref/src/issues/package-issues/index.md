[**@saflib/imports**](../../../index.md)

---

# src/issues/package-issues

## Interfaces

| Interface                                                      | Description |
| -------------------------------------------------------------- | ----------- |
| [PackageDetailForIssues](interfaces/PackageDetailForIssues.md) | -           |
| [PackageIssue](interfaces/PackageIssue.md)                     | -           |

## Type Aliases

| Type Alias                                             | Description |
| ------------------------------------------------------ | ----------- |
| [IssueCountsByKind](type-aliases/IssueCountsByKind.md) | -           |
| [PackageIssueKind](type-aliases/PackageIssueKind.md)   | -           |
| [UsedBy](type-aliases/UsedBy.md)                       | -           |

## Variables

| Variable                                                  | Description                                      |
| --------------------------------------------------------- | ------------------------------------------------ |
| [DEBT\_ISSUE\_KINDS](variables/DEBT_ISSUE_KINDS.md)       | All issue kinds count toward architectural debt. |
| [PACKAGE\_ISSUE\_KINDS](variables/PACKAGE_ISSUE_KINDS.md) | -                                                |

## Functions

| Function                                                          | Description                                                                                                                                             |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [collectPackageIssues](functions/collectPackageIssues.md)         | Graph-derived issues: dead exports/queries (plus merged layoutIssues). Same-file-only exports are not reported — self-use is enough to clear dead-code. |
| [countIssuesByKind](functions/countIssuesByKind.md)               | -                                                                                                                                                       |
| [debtCountFromIssueCounts](functions/debtCountFromIssueCounts.md) | -                                                                                                                                                       |
| [emptyIssueCountsByKind](functions/emptyIssueCountsByKind.md)     | -                                                                                                                                                       |
