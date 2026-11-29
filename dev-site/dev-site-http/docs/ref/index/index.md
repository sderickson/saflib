[**@saflib/dev-site-http**](../index.md)

---

# index

## Interfaces

| Interface                                                      | Description |
| -------------------------------------------------------------- | ----------- |
| [CheckoutPackage](interfaces/CheckoutPackage.md)               | -           |
| [CheckoutStatus](interfaces/CheckoutStatus.md)                 | -           |
| [CommitPackageDetail](interfaces/CommitPackageDetail.md)       | -           |
| [PackageDetailForIssues](interfaces/PackageDetailForIssues.md) | -           |
| [PackageIssue](interfaces/PackageIssue.md)                     | -           |
| [ScanFailure](interfaces/ScanFailure.md)                       | -           |
| [ScanOptions](interfaces/ScanOptions.md)                       | -           |
| [ScanResult](interfaces/ScanResult.md)                         | -           |

## Type Aliases

| Type Alias                                           | Description |
| ---------------------------------------------------- | ----------- |
| [CommitDetail](type-aliases/CommitDetail.md)         | -           |
| [CommitDiff](type-aliases/CommitDiff.md)             | -           |
| [CommitSummary](type-aliases/CommitSummary.md)       | -           |
| [PackageIssueKind](type-aliases/PackageIssueKind.md) | -           |

## Functions

| Function                                                  | Description                                                                                                                                                                                        |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [collectPackageIssues](functions/collectPackageIssues.md) | Graph-derived issues: dead exports/queries (plus merged layoutIssues). Same-file-only exports are not reported — self-use is enough to clear dead-code.                                            |
| [diffCommits](functions/diffCommits.md)                   | Diff two analyzed commits. `from_hash` is the baseline ("before"); `to_hash` is the comparison ("after").                                                                                          |
| [getCheckoutStatus](functions/getCheckoutStatus.md)       | Resolve HEAD and report whether that commit is already analyzed, plus packages when it is.                                                                                                         |
| [getCommit](functions/getCommit.md)                       | -                                                                                                                                                                                                  |
| [getCommitPackage](functions/getCommitPackage.md)         | Package-scoped commit detail for the checkout Spec panel. Assembles exports/tests only under that package's directory.                                                                             |
| [listCommitSummaries](functions/listCommitSummaries.md)   | -                                                                                                                                                                                                  |
| [scanCommits](functions/scanCommits.md)                   | Ingest mainline commits newest-first (tip first), plus divergent feature-branch tips when `limit` is unset. Or analyze a single [ScanOptions.commit\_hash](interfaces/ScanOptions.md#commit_hash). |

## References

### createDevSiteHttpApp

Re-exports [createDevSiteHttpApp](../http/functions/createDevSiteHttpApp.md)

---

### CreateDevSiteHttpAppOptions

Re-exports [CreateDevSiteHttpAppOptions](../http/type-aliases/CreateDevSiteHttpAppOptions.md)

---

### DevSiteHttpAppLease

Re-exports [DevSiteHttpAppLease](../http/type-aliases/DevSiteHttpAppLease.md)

---

### DevSiteHttpEnvSchema

Re-exports [DevSiteHttpEnvSchema](../env/interfaces/DevSiteHttpEnvSchema.md)

---

### startDevSiteService

Re-exports [startDevSiteService](../boot/functions/startDevSiteService.md)

---

### StartDevSiteServiceOptions

Re-exports [StartDevSiteServiceOptions](../boot/type-aliases/StartDevSiteServiceOptions.md)

---

### typedEnv

Re-exports [typedEnv](../env/variables/typedEnv.md)
