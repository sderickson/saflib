**@saflib/dev-site-vue**

---

# @saflib/dev-site-vue

## Interfaces

| Interface                                        | Description |
| ------------------------------------------------ | ----------- |
| [CommitHealth](interfaces/CommitHealth.md)       | -           |
| [PackageDirNode](interfaces/PackageDirNode.md)   | -           |
| [TestFileNavNode](interfaces/TestFileNavNode.md) | -           |
| [TestTreeNode](interfaces/TestTreeNode.md)       | -           |

## Type Aliases

| Type Alias                                               | Description                                                                                                                                                                           |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [CommitHealthStatus](type-aliases/CommitHealthStatus.md) | Timeline health chip for a commit snapshot.                                                                                                                                           |
| [PackageKind](type-aliases/PackageKind.md)               | -                                                                                                                                                                                     |
| [PackageSizeTier](type-aliases/PackageSizeTier.md)       | Rough package size tiers for split/review guidance. Primary signal: total analyzed LOC (prod + test). Thresholds are heuristics tuned on this monorepo — adjust as the product grows. |
| [TestScope](type-aliases/TestScope.md)                   | -                                                                                                                                                                                     |
| [TestTreeNodeKind](type-aliases/TestTreeNodeKind.md)     | -                                                                                                                                                                                     |

## Variables

| Variable                                                           | Description                                                        |
| ------------------------------------------------------------------ | ------------------------------------------------------------------ |
| [CheckoutPage](variables/CheckoutPage.md)                          | -                                                                  |
| [CommitDetailPage](variables/CommitDetailPage.md)                  | -                                                                  |
| [ComparePage](variables/ComparePage.md)                            | -                                                                  |
| [HubPage](variables/HubPage.md)                                    | -                                                                  |
| [PACKAGE\_KIND\_SURFACES](variables/PACKAGE_KIND_SURFACES.md)      | Surfaces this kind will eventually show (besides universal Tests). |
| [PACKAGE\_SIZE\_LABELS](variables/PACKAGE_SIZE_LABELS.md)          | -                                                                  |
| [PACKAGE\_SIZE\_LOC\_BOUNDS](variables/PACKAGE_SIZE_LOC_BOUNDS.md) | Inclusive upper bounds for S / M / L; anything above is XL.        |
| [PlansPage](variables/PlansPage.md)                                | -                                                                  |
| [ReviewPage](variables/ReviewPage.md)                              | -                                                                  |
| [TimelinePage](variables/TimelinePage.md)                          | -                                                                  |

## Functions

| Function                                                          | Description                                                                                                                                                                                |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [buildPackageDirTree](functions/buildPackageDirTree.md)           | Build a directory tree that stops at package.json roots (analyzed packages). Intermediate path segments are dirs; leaf package directories are package nodes.                              |
| [buildPackageTestTree](functions/buildPackageTestTree.md)         | Suite/test tree for a scope (tests only). Prefer buildPackageSpecTree.                                                                                                                     |
| [~~buildTestFileNav~~](functions/buildTestFileNav.md)             | -                                                                                                                                                                                          |
| [classifyPackageKind](functions/classifyPackageKind.md)           | Coerce an API/package.json kind string. Unknown or missing values are `other`. Server-side classification lives in `@saflib/monorepo` (`saf.kind` / identifier deps).                      |
| [classifyPackageSize](functions/classifyPackageSize.md)           | Classify package size. LOC is the main signal; very high test-file counts can nudge M→L or L→XL when near a boundary (many concerns / surfaces).                                           |
| [commitHealth](functions/commitHealth.md)                         | -                                                                                                                                                                                          |
| [extractLeadingJsDocProse](functions/extractLeadingJsDocProse.md) | Leading file-scope `/** ... */` only — must be the first non-trivial thing in the file (after BOM / shebang / `"use strict"` / blanks). Ignores JSDoc on later imports, types, or exports. |
| [formatLoc](functions/formatLoc.md)                               | Compact display for analyzed line counts. Values under 1000 stay exact (`432`); 1000+ round to thousands (`32k`).                                                                          |
| [formatLocPair](functions/formatLocPair.md)                       | Checkout-style pair: `32k/4k` or `432/80`.                                                                                                                                                 |
| [githubCompareUrl](functions/githubCompareUrl.md)                 | GitHub compare URL for changes between two refs (branch names or SHAs).                                                                                                                    |
| [openSource](functions/openSource.md)                             | -                                                                                                                                                                                          |
| [packageKindIcon](functions/packageKindIcon.md)                   | -                                                                                                                                                                                          |
| [packageSizeColor](functions/packageSizeColor.md)                 | Vuetify color name for sidebar chips.                                                                                                                                                      |
| [parsePackageDescription](functions/parsePackageDescription.md)   | -                                                                                                                                                                                          |
| [resolveGithubSourceRef](functions/resolveGithubSourceRef.md)     | Build links to open a repo path in GitHub and/or a local IDE.                                                                                                                              |
| [shortenMarkdownSummary](functions/shortenMarkdownSummary.md)     | Short plain-text summary of a README: optional title + first paragraph.                                                                                                                    |
| [sourceOpenUrls](functions/sourceOpenUrls.md)                     | -                                                                                                                                                                                          |
