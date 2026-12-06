[**@saflib/dev-site-spec**](../../../../index.md)

---

# Interface: components

## Properties

### headers

> **headers**: `never`

---

### parameters

> **parameters**: `never`

---

### pathItems

> **pathItems**: `never`

---

### requestBodies

> **requestBodies**: `never`

---

### responses

> **responses**: `never`

---

### schemas

> **schemas**: `object`

#### branch-review

> **branch-review**: `object`

##### Description

What a branch added, changed, removed and moved, per package, against its fork point.

##### branch-review.analyzer\_version

> **analyzer\_version**: `string`

##### branch-review.base

> **base**: `object`

###### Description

The base ref and its fork point with head.

##### branch-review.base.hash

> **hash**: `string`

##### branch-review.base.ref

> **ref**: `string`

##### branch-review.built\_ms

> **built\_ms**: `number`

##### branch-review.commits

> **commits**: `object`[]

###### Description

The branch's commits, oldest first.

##### branch-review.distribution

> **distribution**: `object`

##### branch-review.distribution.dependencies

> **dependencies**: `object`[]

##### branch-review.distribution.moves

> **moves**: `object`[]

##### branch-review.distribution.packages\_added

> **packages\_added**: `string`[]

##### branch-review.distribution.packages\_removed

> **packages\_removed**: `string`[]

##### branch-review.head

> **head**: `object`

##### branch-review.head.hash

> **hash**: `string`

##### branch-review.head.ref

> **ref**: `string`

##### branch-review.packages

> **packages**: `object`[]

#### branch-review-package

> **branch-review-package**: `object`

##### Description

One package's changes in a branch review.

##### branch-review-package.files

> **files**: `object`[]

##### branch-review-package.items

> **items**: `object`[]

##### branch-review-package.package

> **package**: `object`

##### branch-review-package.package.change

> **change**: `"added"` \| `"removed"` \| `"changed"`

##### branch-review-package.package.counts

> **counts**: `object`

##### branch-review-package.package.counts.behaviors

> **behaviors**: `object`

##### branch-review-package.package.counts.behaviors.added

> **added**: `number`

##### branch-review-package.package.counts.behaviors.changed

> **changed**: `number`

##### branch-review-package.package.counts.behaviors.moved

> **moved**: `number`

##### branch-review-package.package.counts.behaviors.removed

> **removed**: `number`

##### branch-review-package.package.counts.data\_model

> **data\_model**: `object`

##### branch-review-package.package.counts.data\_model.added

> **added**: `number`

##### branch-review-package.package.counts.data\_model.changed

> **changed**: `number`

##### branch-review-package.package.counts.data\_model.moved

> **moved**: `number`

##### branch-review-package.package.counts.data\_model.removed

> **removed**: `number`

##### branch-review-package.package.counts.dependencies

> **dependencies**: `object`

##### branch-review-package.package.counts.dependencies.added

> **added**: `number`

##### branch-review-package.package.counts.dependencies.changed

> **changed**: `number`

##### branch-review-package.package.counts.dependencies.moved

> **moved**: `number`

##### branch-review-package.package.counts.dependencies.removed

> **removed**: `number`

##### branch-review-package.package.counts.docs

> **docs**: `object`

###### Description

The package's own written docs (not shared feature docs or the generated reference).

##### branch-review-package.package.counts.docs.added

> **added**: `number`

##### branch-review-package.package.counts.docs.changed

> **changed**: `number`

##### branch-review-package.package.counts.docs.moved

> **moved**: `number`

##### branch-review-package.package.counts.docs.removed

> **removed**: `number`

##### branch-review-package.package.counts.interface

> **interface**: `object`

##### branch-review-package.package.counts.interface.added

> **added**: `number`

##### branch-review-package.package.counts.interface.changed

> **changed**: `number`

##### branch-review-package.package.counts.interface.moved

> **moved**: `number`

##### branch-review-package.package.counts.interface.removed

> **removed**: `number`

##### branch-review-package.package.counts.internals

> **internals**: `object`

##### branch-review-package.package.counts.internals.added

> **added**: `number`

##### branch-review-package.package.counts.internals.changed

> **changed**: `number`

##### branch-review-package.package.counts.internals.moved

> **moved**: `number`

##### branch-review-package.package.counts.internals.removed

> **removed**: `number`

##### branch-review-package.package.description

> **description**: `string` \| `null`

##### branch-review-package.package.directory

> **directory**: `string`

##### branch-review-package.package.doc\_findings

> **doc\_findings**: `string`[]

###### Description

Package-level doc gaps (reference docs missing or older than the last public change; written docs).

##### branch-review-package.package.files

> **files**: `object`

##### branch-review-package.package.files.added\_lines

> **added\_lines**: `number`

##### branch-review-package.package.files.changed

> **changed**: `number`

##### branch-review-package.package.files.removed\_lines

> **removed\_lines**: `number`

##### branch-review-package.package.kind

> **kind**: `string`

##### branch-review-package.package.package\_name

> **package\_name**: `string`

##### branch-review-package.package.symbol\_doc\_findings

> **symbol\_doc\_findings**: `number`

###### Description

Public symbols with doc findings.

##### branch-review-package.package.used\_by\_base

> **used\_by\_base**: `boolean` \| `null`

###### Description

Packages outside the template, whether base depends on it (directly or through others); null for base's own.

##### branch-review-package.package.violations

> **violations**: `number`

###### Description

Layer rule breaks from this package at head.

#### BranchReview

> **BranchReview**: `object`

##### BranchReview.analyzer\_version

> **analyzer\_version**: `string`

##### BranchReview.base

> **base**: `object`

###### Description

The base ref and its fork point with head.

##### BranchReview.base.hash

> **hash**: `string`

##### BranchReview.base.ref

> **ref**: `string`

##### BranchReview.built\_ms

> **built\_ms**: `number`

##### BranchReview.commits

> **commits**: `object`[]

###### Description

The branch's commits, oldest first.

##### BranchReview.distribution

> **distribution**: `object`

##### BranchReview.distribution.dependencies

> **dependencies**: `object`[]

##### BranchReview.distribution.moves

> **moves**: `object`[]

##### BranchReview.distribution.packages\_added

> **packages\_added**: `string`[]

##### BranchReview.distribution.packages\_removed

> **packages\_removed**: `string`[]

##### BranchReview.head

> **head**: `object`

##### BranchReview.head.hash

> **hash**: `string`

##### BranchReview.head.ref

> **ref**: `string`

##### BranchReview.packages

> **packages**: `object`[]

#### BranchReviewPackage

> **BranchReviewPackage**: `object`

##### BranchReviewPackage.files

> **files**: `object`[]

##### BranchReviewPackage.items

> **items**: `object`[]

##### BranchReviewPackage.package

> **package**: `object`

##### BranchReviewPackage.package.change

> **change**: `"added"` \| `"removed"` \| `"changed"`

##### BranchReviewPackage.package.counts

> **counts**: `object`

##### BranchReviewPackage.package.counts.behaviors

> **behaviors**: `object`

##### BranchReviewPackage.package.counts.behaviors.added

> **added**: `number`

##### BranchReviewPackage.package.counts.behaviors.changed

> **changed**: `number`

##### BranchReviewPackage.package.counts.behaviors.moved

> **moved**: `number`

##### BranchReviewPackage.package.counts.behaviors.removed

> **removed**: `number`

##### BranchReviewPackage.package.counts.data\_model

> **data\_model**: `object`

##### BranchReviewPackage.package.counts.data\_model.added

> **added**: `number`

##### BranchReviewPackage.package.counts.data\_model.changed

> **changed**: `number`

##### BranchReviewPackage.package.counts.data\_model.moved

> **moved**: `number`

##### BranchReviewPackage.package.counts.data\_model.removed

> **removed**: `number`

##### BranchReviewPackage.package.counts.dependencies

> **dependencies**: `object`

##### BranchReviewPackage.package.counts.dependencies.added

> **added**: `number`

##### BranchReviewPackage.package.counts.dependencies.changed

> **changed**: `number`

##### BranchReviewPackage.package.counts.dependencies.moved

> **moved**: `number`

##### BranchReviewPackage.package.counts.dependencies.removed

> **removed**: `number`

##### BranchReviewPackage.package.counts.docs

> **docs**: `object`

###### Description

The package's own written docs (not shared feature docs or the generated reference).

##### BranchReviewPackage.package.counts.docs.added

> **added**: `number`

##### BranchReviewPackage.package.counts.docs.changed

> **changed**: `number`

##### BranchReviewPackage.package.counts.docs.moved

> **moved**: `number`

##### BranchReviewPackage.package.counts.docs.removed

> **removed**: `number`

##### BranchReviewPackage.package.counts.interface

> **interface**: `object`

##### BranchReviewPackage.package.counts.interface.added

> **added**: `number`

##### BranchReviewPackage.package.counts.interface.changed

> **changed**: `number`

##### BranchReviewPackage.package.counts.interface.moved

> **moved**: `number`

##### BranchReviewPackage.package.counts.interface.removed

> **removed**: `number`

##### BranchReviewPackage.package.counts.internals

> **internals**: `object`

##### BranchReviewPackage.package.counts.internals.added

> **added**: `number`

##### BranchReviewPackage.package.counts.internals.changed

> **changed**: `number`

##### BranchReviewPackage.package.counts.internals.moved

> **moved**: `number`

##### BranchReviewPackage.package.counts.internals.removed

> **removed**: `number`

##### BranchReviewPackage.package.description

> **description**: `string` \| `null`

##### BranchReviewPackage.package.directory

> **directory**: `string`

##### BranchReviewPackage.package.doc\_findings

> **doc\_findings**: `string`[]

###### Description

Package-level doc gaps (reference docs missing or older than the last public change; written docs).

##### BranchReviewPackage.package.files

> **files**: `object`

##### BranchReviewPackage.package.files.added\_lines

> **added\_lines**: `number`

##### BranchReviewPackage.package.files.changed

> **changed**: `number`

##### BranchReviewPackage.package.files.removed\_lines

> **removed\_lines**: `number`

##### BranchReviewPackage.package.kind

> **kind**: `string`

##### BranchReviewPackage.package.package\_name

> **package\_name**: `string`

##### BranchReviewPackage.package.symbol\_doc\_findings

> **symbol\_doc\_findings**: `number`

###### Description

Public symbols with doc findings.

##### BranchReviewPackage.package.used\_by\_base

> **used\_by\_base**: `boolean` \| `null`

###### Description

Packages outside the template, whether base depends on it (directly or through others); null for base's own.

##### BranchReviewPackage.package.violations

> **violations**: `number`

###### Description

Layer rule breaks from this package at head.

#### checkout-compare

> **checkout-compare**: `object`

##### Description

Fork-point (merge-base of HEAD and a chosen branch) for Checkout compare mode.

##### checkout-compare.against\_ref

> **against\_ref**: `string`

###### Description

Branch/ref HEAD was compared against (e.g. `main`).

##### checkout-compare.merge\_base\_analyzed

> **merge\_base\_analyzed**: `boolean`

###### Description

True when that fork-point commit has an analysis snapshot.

##### checkout-compare.merge\_base\_authored\_at

> **merge\_base\_authored\_at**: `string`

Format: date-time

###### Description

Author date of the fork-point commit.

##### checkout-compare.merge\_base\_hash

> **merge\_base\_hash**: `string`

###### Description

Full hash of `git merge-base(HEAD, against_ref)`.

##### checkout-compare.merge\_base\_message

> **merge\_base\_message**: `string`

###### Description

Subject of the fork-point commit.

##### checkout-compare.renames

> **renames**: `object`[]

###### Description

File rename pairs from the fork point to HEAD (`git diff --find-renames`). Used by Checkout compare to show moved modules instead of remove+add.

#### CheckoutCompare

> **CheckoutCompare**: `object`

##### CheckoutCompare.against\_ref

> **against\_ref**: `string`

###### Description

Branch/ref HEAD was compared against (e.g. `main`).

##### CheckoutCompare.merge\_base\_analyzed

> **merge\_base\_analyzed**: `boolean`

###### Description

True when that fork-point commit has an analysis snapshot.

##### CheckoutCompare.merge\_base\_authored\_at

> **merge\_base\_authored\_at**: `string`

Format: date-time

###### Description

Author date of the fork-point commit.

##### CheckoutCompare.merge\_base\_hash

> **merge\_base\_hash**: `string`

###### Description

Full hash of `git merge-base(HEAD, against_ref)`.

##### CheckoutCompare.merge\_base\_message

> **merge\_base\_message**: `string`

###### Description

Subject of the fork-point commit.

##### CheckoutCompare.renames

> **renames**: `object`[]

###### Description

File rename pairs from the fork point to HEAD (`git diff --find-renames`). Used by Checkout compare to show moved modules instead of remove+add.

#### commit

> **commit**: `object`

##### Description

Analyzed commit metadata — one row per scanned commit. Does not include per-package / export / test-case payloads (see CommitDetail for those).

##### commit.analyzer\_version

> **analyzer\_version**: `string`

###### Description

Version string of the analyzer that produced this snapshot.

###### Example

```ts
1;
```

##### commit.authored\_at

> **authored\_at**: `string`

Format: date-time

###### Description

Author date from the commit (`%aI`).

###### Example

```ts
2026-08-12T10:00:00-07:00
```

##### commit.computed\_at

> **computed\_at**: `string`

Format: date-time

###### Description

When this snapshot was written to the database.

###### Example

```ts
2026-08-12T11:00:00-07:00
```

##### commit.hash

> **hash**: `string`

###### Description

Full 40-char commit object hash.

###### Example

```ts
a1b2c3d4e5f6789012345678901234567890abcd;
```

##### commit.message

> **message**: `string`

###### Description

Full commit message (subject + body).

###### Example

```ts
Add inventory for package metrics
```

##### commit.parent\_hashes

> **parent\_hashes**: `string`[]

###### Description

Parent commit hashes (empty for the root commit).

##### commit.refs

> **refs**: `object`[]

###### Description

Branch/tag pointers that currently resolve to this commit.

##### commit.status

> **status**: `"pending"` \| `"complete"` \| `"failed"`

###### Description

Analysis status for this commit.

###### Example

```ts
complete
@enum {string}
```

#### Commit

> **Commit**: `object`

##### Commit.analyzer\_version

> **analyzer\_version**: `string`

###### Description

Version string of the analyzer that produced this snapshot.

###### Example

```ts
1;
```

##### Commit.authored\_at

> **authored\_at**: `string`

Format: date-time

###### Description

Author date from the commit (`%aI`).

###### Example

```ts
2026-08-12T10:00:00-07:00
```

##### Commit.computed\_at

> **computed\_at**: `string`

Format: date-time

###### Description

When this snapshot was written to the database.

###### Example

```ts
2026-08-12T11:00:00-07:00
```

##### Commit.hash

> **hash**: `string`

###### Description

Full 40-char commit object hash.

###### Example

```ts
a1b2c3d4e5f6789012345678901234567890abcd;
```

##### Commit.message

> **message**: `string`

###### Description

Full commit message (subject + body).

###### Example

```ts
Add inventory for package metrics
```

##### Commit.parent\_hashes

> **parent\_hashes**: `string`[]

###### Description

Parent commit hashes (empty for the root commit).

##### Commit.refs

> **refs**: `object`[]

###### Description

Branch/tag pointers that currently resolve to this commit.

##### Commit.status

> **status**: `"pending"` \| `"complete"` \| `"failed"`

###### Description

Analysis status for this commit.

###### Example

```ts
complete
@enum {string}
```

#### commit-detail

> **commit-detail**: `object`

##### Description

Full static-analysis snapshot for one commit — metadata plus per-package metrics, exports, and test cases.

##### commit-detail.commit

> **commit**: `object`

##### commit-detail.commit.analyzer\_version

> **analyzer\_version**: `string`

###### Description

Version string of the analyzer that produced this snapshot.

###### Example

```ts
1;
```

##### commit-detail.commit.authored\_at

> **authored\_at**: `string`

Format: date-time

###### Description

Author date from the commit (`%aI`).

###### Example

```ts
2026-08-12T10:00:00-07:00
```

##### commit-detail.commit.computed\_at

> **computed\_at**: `string`

Format: date-time

###### Description

When this snapshot was written to the database.

###### Example

```ts
2026-08-12T11:00:00-07:00
```

##### commit-detail.commit.hash

> **hash**: `string`

###### Description

Full 40-char commit object hash.

###### Example

```ts
a1b2c3d4e5f6789012345678901234567890abcd;
```

##### commit-detail.commit.message

> **message**: `string`

###### Description

Full commit message (subject + body).

###### Example

```ts
Add inventory for package metrics
```

##### commit-detail.commit.parent\_hashes

> **parent\_hashes**: `string`[]

###### Description

Parent commit hashes (empty for the root commit).

##### commit-detail.commit.refs

> **refs**: `object`[]

###### Description

Branch/tag pointers that currently resolve to this commit.

##### commit-detail.commit.status

> **status**: `"pending"` \| `"complete"` \| `"failed"`

###### Description

Analysis status for this commit.

###### Example

```ts
complete
@enum {string}
```

##### commit-detail.exports

> **exports**: `object`[]

##### commit-detail.package\_metrics

> **package\_metrics**: `object`[]

##### commit-detail.test\_cases

> **test\_cases**: `object`[]

#### commit-diff

> **commit-diff**: `object`

##### Description

Delta between two analyzed commits. Exports and test cases are identity-based (add/remove only — a rename shows up as remove + add). Package metrics include a `changed` list when the same package_name exists on both sides with different counts.

##### commit-diff.db\_schemas

> **db\_schemas**: `object`

###### Description

Structural drizzle table/column deltas across both commits.

##### commit-diff.db\_schemas.columns

> **columns**: `object`

##### commit-diff.db\_schemas.columns.added

> **added**: `object`[]

##### commit-diff.db\_schemas.columns.changed

> **changed**: `object`[]

##### commit-diff.db\_schemas.columns.removed

> **removed**: `object`[]

##### commit-diff.db\_schemas.tables

> **tables**: `object`

##### commit-diff.db\_schemas.tables.added

> **added**: `object`[]

##### commit-diff.db\_schemas.tables.removed

> **removed**: `object`[]

##### commit-diff.exports

> **exports**: `object`

##### commit-diff.exports.added

> **added**: `object`[]

##### commit-diff.exports.removed

> **removed**: `object`[]

##### commit-diff.from\_hash

> **from\_hash**: `string`

###### Description

Baseline commit hash (the "before").

##### commit-diff.package\_metrics

> **package\_metrics**: `object`

##### commit-diff.package\_metrics.added

> **added**: `object`[]

##### commit-diff.package\_metrics.changed

> **changed**: `object`[]

##### commit-diff.package\_metrics.removed

> **removed**: `object`[]

##### commit-diff.test\_cases

> **test\_cases**: `object`

##### commit-diff.test\_cases.added

> **added**: `object`[]

##### commit-diff.test\_cases.removed

> **removed**: `object`[]

##### commit-diff.to\_hash

> **to\_hash**: `string`

###### Description

Comparison commit hash (the "after").

#### commit-ref

> **commit-ref**: `object`

##### Description

A branch or tag pointer observed at scan time for a commit.

##### commit-ref.is\_main\_ancestor

> **is\_main\_ancestor**: `boolean`

###### Description

True when this commit is an ancestor of the configured main branch (including main itself). Used to distinguish mainline history from feature-branch tips.

##### commit-ref.name

> **name**: `string`

###### Description

Ref name without the `refs/heads/` or `refs/tags/` prefix.

###### Example

```ts
main;
```

##### commit-ref.type

> **type**: `"branch"` \| `"tag"`

###### Description

Whether this ref is a branch or a tag.

#### commit-summary

> **commit-summary**: `object`

##### Description

List-friendly commit row — same metadata as Commit, without the nested inventory payloads. Used by GET /commits.

##### commit-summary.analyzer\_version

> **analyzer\_version**: `string`

##### commit-summary.authored\_at

> **authored\_at**: `string`

Format: date-time

##### commit-summary.computed\_at

> **computed\_at**: `string`

Format: date-time

##### commit-summary.hash

> **hash**: `string`

###### Description

Full 40-char commit object hash.

###### Example

```ts
a1b2c3d4e5f6789012345678901234567890abcd;
```

##### commit-summary.message

> **message**: `string`

###### Description

Full commit message (subject + body).

##### commit-summary.parent\_hashes

> **parent\_hashes**: `string`[]

##### commit-summary.refs

> **refs**: `object`[]

##### commit-summary.status

> **status**: `"pending"` \| `"complete"` \| `"failed"`

##### commit-summary.summary\_metrics

> **summary\_metrics**: `object`

###### Description

Rollup counts across all packages at this commit, for timeline health indicators without fetching CommitDetail.

##### commit-summary.summary\_metrics.debt\_count

> **debt\_count**: `number`

###### Description

Sum of all issue kinds (dead-code + oversized-file + package-layout).

##### commit-summary.summary\_metrics.export\_count

> **export\_count**: `number`

##### commit-summary.summary\_metrics.has\_issue\_stats

> **has\_issue\_stats**: `boolean`

###### Description

True when package_issue_stats were computed for this commit (including a zero-debt sentinel). False for commits scanned before issue stats.

##### commit-summary.summary\_metrics.issue\_counts\_by\_kind

> **issue\_counts\_by\_kind**: `object`

##### commit-summary.summary\_metrics.issue\_counts\_by\_kind.dead-code

> **dead-code**: `number`

##### commit-summary.summary\_metrics.issue\_counts\_by\_kind.oversized-file

> **oversized-file**: `number`

##### commit-summary.summary\_metrics.issue\_counts\_by\_kind.package-layout

> **package-layout**: `number`

##### commit-summary.summary\_metrics.package\_count

> **package\_count**: `number`

##### commit-summary.summary\_metrics.source\_files

> **source\_files**: `number`

##### commit-summary.summary\_metrics.source\_lines

> **source\_lines**: `number`

##### commit-summary.summary\_metrics.test\_case\_count

> **test\_case\_count**: `number`

##### commit-summary.summary\_metrics.test\_files

> **test\_files**: `number`

##### commit-summary.summary\_metrics.test\_lines

> **test\_lines**: `number`

#### CommitDetail

> **CommitDetail**: `object`

##### CommitDetail.commit

> **commit**: `object`

##### CommitDetail.commit.analyzer\_version

> **analyzer\_version**: `string`

###### Description

Version string of the analyzer that produced this snapshot.

###### Example

```ts
1;
```

##### CommitDetail.commit.authored\_at

> **authored\_at**: `string`

Format: date-time

###### Description

Author date from the commit (`%aI`).

###### Example

```ts
2026-08-12T10:00:00-07:00
```

##### CommitDetail.commit.computed\_at

> **computed\_at**: `string`

Format: date-time

###### Description

When this snapshot was written to the database.

###### Example

```ts
2026-08-12T11:00:00-07:00
```

##### CommitDetail.commit.hash

> **hash**: `string`

###### Description

Full 40-char commit object hash.

###### Example

```ts
a1b2c3d4e5f6789012345678901234567890abcd;
```

##### CommitDetail.commit.message

> **message**: `string`

###### Description

Full commit message (subject + body).

###### Example

```ts
Add inventory for package metrics
```

##### CommitDetail.commit.parent\_hashes

> **parent\_hashes**: `string`[]

###### Description

Parent commit hashes (empty for the root commit).

##### CommitDetail.commit.refs

> **refs**: `object`[]

###### Description

Branch/tag pointers that currently resolve to this commit.

##### CommitDetail.commit.status

> **status**: `"pending"` \| `"complete"` \| `"failed"`

###### Description

Analysis status for this commit.

###### Example

```ts
complete
@enum {string}
```

##### CommitDetail.exports

> **exports**: `object`[]

##### CommitDetail.package\_metrics

> **package\_metrics**: `object`[]

##### CommitDetail.test\_cases

> **test\_cases**: `object`[]

#### CommitDiff

> **CommitDiff**: `object`

##### CommitDiff.db\_schemas

> **db\_schemas**: `object`

###### Description

Structural drizzle table/column deltas across both commits.

##### CommitDiff.db\_schemas.columns

> **columns**: `object`

##### CommitDiff.db\_schemas.columns.added

> **added**: `object`[]

##### CommitDiff.db\_schemas.columns.changed

> **changed**: `object`[]

##### CommitDiff.db\_schemas.columns.removed

> **removed**: `object`[]

##### CommitDiff.db\_schemas.tables

> **tables**: `object`

##### CommitDiff.db\_schemas.tables.added

> **added**: `object`[]

##### CommitDiff.db\_schemas.tables.removed

> **removed**: `object`[]

##### CommitDiff.exports

> **exports**: `object`

##### CommitDiff.exports.added

> **added**: `object`[]

##### CommitDiff.exports.removed

> **removed**: `object`[]

##### CommitDiff.from\_hash

> **from\_hash**: `string`

###### Description

Baseline commit hash (the "before").

##### CommitDiff.package\_metrics

> **package\_metrics**: `object`

##### CommitDiff.package\_metrics.added

> **added**: `object`[]

##### CommitDiff.package\_metrics.changed

> **changed**: `object`[]

##### CommitDiff.package\_metrics.removed

> **removed**: `object`[]

##### CommitDiff.test\_cases

> **test\_cases**: `object`

##### CommitDiff.test\_cases.added

> **added**: `object`[]

##### CommitDiff.test\_cases.removed

> **removed**: `object`[]

##### CommitDiff.to\_hash

> **to\_hash**: `string`

###### Description

Comparison commit hash (the "after").

#### CommitRef

> **CommitRef**: `object`

##### CommitRef.is\_main\_ancestor

> **is\_main\_ancestor**: `boolean`

###### Description

True when this commit is an ancestor of the configured main branch (including main itself). Used to distinguish mainline history from feature-branch tips.

##### CommitRef.name

> **name**: `string`

###### Description

Ref name without the `refs/heads/` or `refs/tags/` prefix.

###### Example

```ts
main;
```

##### CommitRef.type

> **type**: `"branch"` \| `"tag"`

###### Description

Whether this ref is a branch or a tag.

#### CommitSummary

> **CommitSummary**: `object`

##### CommitSummary.analyzer\_version

> **analyzer\_version**: `string`

##### CommitSummary.authored\_at

> **authored\_at**: `string`

Format: date-time

##### CommitSummary.computed\_at

> **computed\_at**: `string`

Format: date-time

##### CommitSummary.hash

> **hash**: `string`

###### Description

Full 40-char commit object hash.

###### Example

```ts
a1b2c3d4e5f6789012345678901234567890abcd;
```

##### CommitSummary.message

> **message**: `string`

###### Description

Full commit message (subject + body).

##### CommitSummary.parent\_hashes

> **parent\_hashes**: `string`[]

##### CommitSummary.refs

> **refs**: `object`[]

##### CommitSummary.status

> **status**: `"pending"` \| `"complete"` \| `"failed"`

##### CommitSummary.summary\_metrics

> **summary\_metrics**: `object`

###### Description

Rollup counts across all packages at this commit, for timeline health indicators without fetching CommitDetail.

##### CommitSummary.summary\_metrics.debt\_count

> **debt\_count**: `number`

###### Description

Sum of all issue kinds (dead-code + oversized-file + package-layout).

##### CommitSummary.summary\_metrics.export\_count

> **export\_count**: `number`

##### CommitSummary.summary\_metrics.has\_issue\_stats

> **has\_issue\_stats**: `boolean`

###### Description

True when package_issue_stats were computed for this commit (including a zero-debt sentinel). False for commits scanned before issue stats.

##### CommitSummary.summary\_metrics.issue\_counts\_by\_kind

> **issue\_counts\_by\_kind**: `object`

##### CommitSummary.summary\_metrics.issue\_counts\_by\_kind.dead-code

> **dead-code**: `number`

##### CommitSummary.summary\_metrics.issue\_counts\_by\_kind.oversized-file

> **oversized-file**: `number`

##### CommitSummary.summary\_metrics.issue\_counts\_by\_kind.package-layout

> **package-layout**: `number`

##### CommitSummary.summary\_metrics.package\_count

> **package\_count**: `number`

##### CommitSummary.summary\_metrics.source\_files

> **source\_files**: `number`

##### CommitSummary.summary\_metrics.source\_lines

> **source\_lines**: `number`

##### CommitSummary.summary\_metrics.test\_case\_count

> **test\_case\_count**: `number`

##### CommitSummary.summary\_metrics.test\_files

> **test\_files**: `number`

##### CommitSummary.summary\_metrics.test\_lines

> **test\_lines**: `number`

#### db-inventory

> **db-inventory**: `object`

##### Description

Drizzle table inventory for one db package (schemas + query dirs).

##### db-inventory.entities

> **entities**: `object`[]

#### db-schema-column

> **db-schema-column**: `object`

##### Description

A drizzle column identity for schema diffs.

##### db-schema-column.docstring?

> `optional` **docstring?**: `string` \| `null`

##### db-schema-column.package\_name

> **package\_name**: `string`

##### db-schema-column.prop\_name

> **prop\_name**: `string`

##### db-schema-column.sql\_name

> **sql\_name**: `string`

##### db-schema-column.table\_name

> **table\_name**: `string`

##### db-schema-column.type\_kind

> **type\_kind**: `string`

#### db-schema-table

> **db-schema-table**: `object`

##### Description

A drizzle table identity for schema diffs.

##### db-schema-table.docstring?

> `optional` **docstring?**: `string` \| `null`

##### db-schema-table.export\_name

> **export\_name**: `string`

##### db-schema-table.file\_path

> **file\_path**: `string`

##### db-schema-table.package\_name

> **package\_name**: `string`

##### db-schema-table.table\_name

> **table\_name**: `string`

#### DbInventory

> **DbInventory**: `object`

##### DbInventory.entities

> **entities**: `object`[]

#### DbSchemaColumn

> **DbSchemaColumn**: `object`

##### DbSchemaColumn.docstring?

> `optional` **docstring?**: `string` \| `null`

##### DbSchemaColumn.package\_name

> **package\_name**: `string`

##### DbSchemaColumn.prop\_name

> **prop\_name**: `string`

##### DbSchemaColumn.sql\_name

> **sql\_name**: `string`

##### DbSchemaColumn.table\_name

> **table\_name**: `string`

##### DbSchemaColumn.type\_kind

> **type\_kind**: `string`

#### DbSchemaTable

> **DbSchemaTable**: `object`

##### DbSchemaTable.docstring?

> `optional` **docstring?**: `string` \| `null`

##### DbSchemaTable.export\_name

> **export\_name**: `string`

##### DbSchemaTable.file\_path

> **file\_path**: `string`

##### DbSchemaTable.package\_name

> **package\_name**: `string`

##### DbSchemaTable.table\_name

> **table\_name**: `string`

#### error

> **error**: `object`

##### error.code?

> `optional` **code?**: `string`

###### Description

A short, machine-readable error code, for when HTTP status codes are not sufficient.

##### error.message?

> `optional` **message?**: `string`

###### Description

A human-readable description of the error.

###### Example

```ts
The requested resource could not be found.
```

#### Error

> **Error**: `object`

##### Error.code?

> `optional` **code?**: `string`

###### Description

A short, machine-readable error code, for when HTTP status codes are not sufficient.

##### Error.message?

> `optional` **message?**: `string`

###### Description

A human-readable description of the error.

###### Example

```ts
The requested resource could not be found.
```

#### export-entry

> **export-entry**: `object`

##### Description

One exported symbol extracted from a source file at a commit.

##### export-entry.docstring

> **docstring**: `string` \| `null`

###### Description

First prose line of the leading JSDoc on the export declaration. Null when absent or for bare re-exports (`export { a }`).

###### Example

```ts
Walk commits newest-first without checking out.
```

##### export-entry.file\_path

> **file\_path**: `string`

###### Description

Path relative to the repo root.

###### Example

```ts
saflib / git / log.ts;
```

##### export-entry.kind

> **kind**: `"function"` \| `"class"` \| `"interface"` \| `"type"` \| `"const"` \| `"enum"` \| `"variable"` \| `"component"` \| `"prop"` \| `"emit"` \| `"model"`

###### Description

Declaration kind (mirrors `@saflib/parser`'s ExportKind).

##### export-entry.name

> **name**: `string`

###### Description

Exported symbol name.

###### Example

```ts
log;
```

##### export-entry.package\_name

> **package\_name**: `string`

###### Description

npm package that owns this file.

###### Example

```ts
@saflib/git
```

##### export-entry.signature

> **signature**: `string` \| `null`

###### Description

Syntactic display signature from the AST (no type-checker). Null for re-exports without a local declaration.

###### Example

```ts
(repo_root: string, options?: LogOptions)
```

##### export-entry.used\_by?

> `optional` **used\_by?**: `object`[]

###### Description

Non-test product files that import this export (named import match, or whole-module import when names are `*` / default / empty).

#### ExportEntry

> **ExportEntry**: `object`

##### ExportEntry.docstring

> **docstring**: `string` \| `null`

###### Description

First prose line of the leading JSDoc on the export declaration. Null when absent or for bare re-exports (`export { a }`).

###### Example

```ts
Walk commits newest-first without checking out.
```

##### ExportEntry.file\_path

> **file\_path**: `string`

###### Description

Path relative to the repo root.

###### Example

```ts
saflib / git / log.ts;
```

##### ExportEntry.kind

> **kind**: `"function"` \| `"class"` \| `"interface"` \| `"type"` \| `"const"` \| `"enum"` \| `"variable"` \| `"component"` \| `"prop"` \| `"emit"` \| `"model"`

###### Description

Declaration kind (mirrors `@saflib/parser`'s ExportKind).

##### ExportEntry.name

> **name**: `string`

###### Description

Exported symbol name.

###### Example

```ts
log;
```

##### ExportEntry.package\_name

> **package\_name**: `string`

###### Description

npm package that owns this file.

###### Example

```ts
@saflib/git
```

##### ExportEntry.signature

> **signature**: `string` \| `null`

###### Description

Syntactic display signature from the AST (no type-checker). Null for re-exports without a local declaration.

###### Example

```ts
(repo_root: string, options?: LogOptions)
```

##### ExportEntry.used\_by?

> `optional` **used\_by?**: `object`[]

###### Description

Non-test product files that import this export (named import match, or whole-module import when names are `*` / default / empty).

#### index

> **index**: `object` & (\{ `context`: \{ `method?`: `"email"`; \}; `event`: `"login"`; \} \| \{ `context?`: \{ `method?`: `"email"`; \}; `event?`: `"signup"`; \} \| \{ `event?`: `"signup_view"`; \} \| \{ `event?`: `"verify_email"`; \})

##### Type Declaration

###### client?

> `optional` **client?**: `string`

###### Description

The frontend client that triggered the event. For web, it should be "web-{spa-name}".

###### component?

> `optional` **component?**: `string`

###### Description

The component that triggered the event. For vue, it should be the component name.

###### event

> **event**: `string`

###### view?

> `optional` **view?**: `string`

###### Description

The page that triggered the event. For vue, it should be the route name provided by vue router.

#### issue-counts-by-kind

> **issue-counts-by-kind**: `object`

##### Description

Per-kind issue counts for a commit or package (all kinds count as debt).

##### issue-counts-by-kind.dead-code

> **dead-code**: `number`

##### issue-counts-by-kind.oversized-file

> **oversized-file**: `number`

##### issue-counts-by-kind.package-layout

> **package-layout**: `number`

#### IssueCountsByKind

> **IssueCountsByKind**: `object`

##### IssueCountsByKind.dead-code

> **dead-code**: `number`

##### IssueCountsByKind.oversized-file

> **oversized-file**: `number`

##### IssueCountsByKind.package-layout

> **package-layout**: `number`

#### items

> **items**: `object`

##### items.file\_path

> **file\_path**: `string`

###### Description

Path within the importing package (no package-root prefix).

##### items.package\_name

> **package\_name**: `string`

##### items.repo\_path

> **repo\_path**: `string`

###### Description

Repo-relative path for source links.

#### login

> **login**: `object`

##### login.context

> **context**: `object`

##### login.context.method?

> `optional` **method?**: `"email"`

##### login.event

> **event**: `"login"`

#### package-graph

> **package-graph**: `object`

##### Description

The product's packages at one commit and the runtime dependencies between them, read from each package.json in git (no analysis needed). Packages outside the product root (e.g. saflib) are left out.

##### package-graph.edges

> **edges**: `object`[]

###### Description

Runtime dependencies (package.json `dependencies`) between product packages.

##### package-graph.hash

> **hash**: `string`

##### package-graph.packages

> **packages**: `object`[]

##### package-graph.product\_root

> **product\_root**: `string`

###### Description

Repo-relative product root ("" when the repo is the product).

#### package-issue

> **package-issue**: `object`

##### package-issue.file\_path

> **file\_path**: `string`

###### Description

Package-local path for display

##### package-issue.kind

> **kind**: `"dead-code"` \| `"oversized-file"` \| `"package-layout"`

##### package-issue.kind\_label

> **kind\_label**: `string`

##### package-issue.name

> **name**: `string`

##### package-issue.repo\_path

> **repo\_path**: `string`

###### Description

Repo-relative path for open-source links

##### package-issue.title

> **title**: `string`

#### package-metrics

> **package-metrics**: `object`

##### Description

Per-package file/LOC inventory at a single commit.

##### package-metrics.debt\_count

> **debt\_count**: `number`

###### Description

Sum of all issue kinds (dead-code + oversized-file + package-layout).

##### package-metrics.dependencies?

> `optional` **dependencies?**: `string`[]

###### Description

npm package names from this package's own package.json dependencies (not devDependencies) — e.g. used to show a "run this workflow" button when a package depends on a `*-workflows` package.

###### Example

```ts
["@saflib/drizzle", "@saflib/drizzle-workflows"];
```

##### package-metrics.directory

> **directory**: `string`

###### Description

Package directory relative to the analyzed product root.

###### Example

```ts
saflib / git;
```

##### package-metrics.issue\_counts\_by\_kind

> **issue\_counts\_by\_kind**: `object`

##### package-metrics.issue\_counts\_by\_kind.dead-code

> **dead-code**: `number`

##### package-metrics.issue\_counts\_by\_kind.oversized-file

> **oversized-file**: `number`

##### package-metrics.issue\_counts\_by\_kind.package-layout

> **package-layout**: `number`

##### package-metrics.kind?

> `optional` **kind?**: `"app"` \| `"http-app"` \| `"http"` \| `"http-common"` \| `"domain"` \| `"integration"` \| `"db"` \| `"spec"` \| `"objects"` \| `"spa"` \| `"vue"` \| `"sdk"` \| `"sdk-common"` \| `"lib"` \| `"test"` \| `"other"`

###### Description

Package layer kind. From package.json saf.kind when set, otherwise inferred from a unique identifier dependency such as @saflib/drizzle (db), @saflib/express (http), @saflib/openapi (spec), @saflib/sdk (sdk), or @saflib/vue (spa).

##### package-metrics.package\_name

> **package\_name**: `string`

###### Description

npm package name (e.g. `@saflib/git`).

###### Example

```ts
@saflib/git
```

##### package-metrics.prod\_lines

> **prod\_lines**: `number`

###### Description

Production (non-test) source lines.

##### package-metrics.source\_files

> **source\_files**: `number`

###### Description

Count of source files (excluding tests).

##### package-metrics.source\_lines

> **source\_lines**: `number`

###### Description

Total lines across source files.

##### package-metrics.test\_files

> **test\_files**: `number`

###### Description

Count of test files.

##### package-metrics.test\_lines

> **test\_lines**: `number`

###### Description

Test file lines.

#### PackageGraph

> **PackageGraph**: `object`

##### PackageGraph.edges

> **edges**: `object`[]

###### Description

Runtime dependencies (package.json `dependencies`) between product packages.

##### PackageGraph.hash

> **hash**: `string`

##### PackageGraph.packages

> **packages**: `object`[]

##### PackageGraph.product\_root

> **product\_root**: `string`

###### Description

Repo-relative product root ("" when the repo is the product).

#### PackageIssue

> **PackageIssue**: `object`

##### PackageIssue.file\_path

> **file\_path**: `string`

###### Description

Package-local path for display

##### PackageIssue.kind

> **kind**: `"dead-code"` \| `"oversized-file"` \| `"package-layout"`

##### PackageIssue.kind\_label

> **kind\_label**: `string`

##### PackageIssue.name

> **name**: `string`

##### PackageIssue.repo\_path

> **repo\_path**: `string`

###### Description

Repo-relative path for open-source links

##### PackageIssue.title

> **title**: `string`

#### PackageMetrics

> **PackageMetrics**: `object`

##### PackageMetrics.debt\_count

> **debt\_count**: `number`

###### Description

Sum of all issue kinds (dead-code + oversized-file + package-layout).

##### PackageMetrics.dependencies?

> `optional` **dependencies?**: `string`[]

###### Description

npm package names from this package's own package.json dependencies (not devDependencies) — e.g. used to show a "run this workflow" button when a package depends on a `*-workflows` package.

###### Example

```ts
["@saflib/drizzle", "@saflib/drizzle-workflows"];
```

##### PackageMetrics.directory

> **directory**: `string`

###### Description

Package directory relative to the analyzed product root.

###### Example

```ts
saflib / git;
```

##### PackageMetrics.issue\_counts\_by\_kind

> **issue\_counts\_by\_kind**: `object`

##### PackageMetrics.issue\_counts\_by\_kind.dead-code

> **dead-code**: `number`

##### PackageMetrics.issue\_counts\_by\_kind.oversized-file

> **oversized-file**: `number`

##### PackageMetrics.issue\_counts\_by\_kind.package-layout

> **package-layout**: `number`

##### PackageMetrics.kind?

> `optional` **kind?**: `"app"` \| `"http-app"` \| `"http"` \| `"http-common"` \| `"domain"` \| `"integration"` \| `"db"` \| `"spec"` \| `"objects"` \| `"spa"` \| `"vue"` \| `"sdk"` \| `"sdk-common"` \| `"lib"` \| `"test"` \| `"other"`

###### Description

Package layer kind. From package.json saf.kind when set, otherwise inferred from a unique identifier dependency such as @saflib/drizzle (db), @saflib/express (http), @saflib/openapi (spec), @saflib/sdk (sdk), or @saflib/vue (spa).

##### PackageMetrics.package\_name

> **package\_name**: `string`

###### Description

npm package name (e.g. `@saflib/git`).

###### Example

```ts
@saflib/git
```

##### PackageMetrics.prod\_lines

> **prod\_lines**: `number`

###### Description

Production (non-test) source lines.

##### PackageMetrics.source\_files

> **source\_files**: `number`

###### Description

Count of source files (excluding tests).

##### PackageMetrics.source\_lines

> **source\_lines**: `number`

###### Description

Total lines across source files.

##### PackageMetrics.test\_files

> **test\_files**: `number`

###### Description

Count of test files.

##### PackageMetrics.test\_lines

> **test\_lines**: `number`

###### Description

Test file lines.

#### preview-step-entry

> **preview-step-entry**: `object`

##### Description

One step a workflow-run preview walked past — either applied (its file content folded into the preview's synthetic commit) or skipped, when its kind (`prompt`/`command`/`npm-script`/`update`, or anything else that isn't mechanical) genuinely needs a real run.

##### preview-step-entry.applied

> **applied**: `boolean`

###### Description

Whether this step's effect is reflected in the preview's diff.

##### preview-step-entry.files?

> `optional` **files?**: `object`[]

###### Description

Only set for applied `copy`/`transform-file` steps — the files it wrote.

##### preview-step-entry.kind

> **kind**: `string`

###### Description

The step's kind (e.g. `copy`, `transform-file`, `cd`, `command`, `call-workflow`).

###### Example

```ts
copy;
```

##### preview-step-entry.reason?

> `optional` **reason?**: `string`

###### Description

Why a step wasn't applied — its kind isn't previewable, or it threw while trying.

###### Example

```ts
needs a real run
```

##### preview-step-entry.step\_index

> **step\_index**: `number`

###### Description

Index within that workflow's own step list.

##### preview-step-entry.workflow\_id

> **workflow\_id**: `string`

###### Description

The root workflow's id, or a nested `call-workflow` target's id — lets the UI say _which_ workflow a given step belongs to.

###### Example

```ts
drizzle / add - query;
```

#### PreviewStepEntry

> **PreviewStepEntry**: `object`

##### PreviewStepEntry.applied

> **applied**: `boolean`

###### Description

Whether this step's effect is reflected in the preview's diff.

##### PreviewStepEntry.files?

> `optional` **files?**: `object`[]

###### Description

Only set for applied `copy`/`transform-file` steps — the files it wrote.

##### PreviewStepEntry.kind

> **kind**: `string`

###### Description

The step's kind (e.g. `copy`, `transform-file`, `cd`, `command`, `call-workflow`).

###### Example

```ts
copy;
```

##### PreviewStepEntry.reason?

> `optional` **reason?**: `string`

###### Description

Why a step wasn't applied — its kind isn't previewable, or it threw while trying.

###### Example

```ts
needs a real run
```

##### PreviewStepEntry.step\_index

> **step\_index**: `number`

###### Description

Index within that workflow's own step list.

##### PreviewStepEntry.workflow\_id

> **workflow\_id**: `string`

###### Description

The root workflow's id, or a nested `call-workflow` target's id — lets the UI say _which_ workflow a given step belongs to.

###### Example

```ts
drizzle / add - query;
```

#### ProductEvent

> **ProductEvent**: `object` & (\{ `context`: \{ `method?`: `"email"`; \}; `event`: `"login"`; \} \| \{ `context?`: \{ `method?`: `"email"`; \}; `event?`: `"signup"`; \} \| \{ `event?`: `"signup_view"`; \} \| \{ `event?`: `"verify_email"`; \})

##### Type Declaration

###### client?

> `optional` **client?**: `string`

###### Description

The frontend client that triggered the event. For web, it should be "web-{spa-name}".

###### component?

> `optional` **component?**: `string`

###### Description

The component that triggered the event. For vue, it should be the component name.

###### event

> **event**: `string`

###### view?

> `optional` **view?**: `string`

###### Description

The page that triggered the event. For vue, it should be the route name provided by vue router.

#### review-behavior

> **review-behavior**: `object`

##### Description

A test covering an export, and whether the branch added or removed it.

##### review-behavior.change

> **change**: `"added"` \| `"removed"` \| `"unchanged"`

##### review-behavior.file\_path

> **file\_path**: `string`

##### review-behavior.line

> **line**: `number` \| `null`

##### review-behavior.name

> **name**: `string`

#### review-bundle

> **review-bundle**: `object`

##### Description

A group of commits with one purpose (feature, fix, refactoring or upkeep).

##### review-bundle.comments

> **comments**: `object`[]

###### Description

The reviewer's comments on it, oldest first.

##### review-bundle.commits

> **commits**: `string`[]

###### Description

Full commit hashes, oldest first.

##### review-bundle.kind

> **kind**: `"feature"` \| `"fix"` \| `"refactor"` \| `"chore"`

##### review-bundle.questions

> **questions**: `object`[]

###### Description

Questions for the reviewer, in order.

##### review-bundle.slug

> **slug**: `string`

###### Description

Stable id within the branch.

##### review-bundle.summary

> **summary**: `string`

###### Description

Markdown: what it does and why.

##### review-bundle.title

> **title**: `string`

#### review-bundle-file

> **review-bundle-file**: `object`

##### Description

A file one bundle's commits touched: its change over those commits, and its content at head, so a "reviewed" mark can lapse when the file changes again.

##### review-bundle-file.added\_lines

> **added\_lines**: `number`

###### Description

Summed over the bundle's commits; 0 for binary files.

##### review-bundle-file.head\_blob

> **head\_blob**: `string` \| `null`

###### Description

The file's blob hash at head; null when it's gone.

##### review-bundle-file.package\_directory

> **package\_directory**: `string` \| `null`

###### Description

That package's directory, repo-relative ("" for the root package).

##### review-bundle-file.package\_kind

> **package\_kind**: `string` \| `null`

###### Description

That package's kind (`spec`, `http`, `sdk`, `db`, `spa`, `lib`…), when it's in one.

##### review-bundle-file.package\_name

> **package\_name**: `string` \| `null`

###### Description

The package it's in, when it's in one.

##### review-bundle-file.path

> **path**: `string`

###### Description

Repo-relative, at head (where it was, for a removed file).

##### review-bundle-file.removed\_lines

> **removed\_lines**: `number`

##### review-bundle-file.status

> **status**: `"added"` \| `"modified"` \| `"removed"`

##### review-bundle-file.tests?

> `optional` **tests?**: `object`[]

###### Description

Test files only: every test declared in the file at head, and those the branch removed, in file order (removed ones last), so its whole spec can be read as a tree.

#### review-bundle-route

> **review-bundle-route**: `object`

##### Description

One API route a review bundle touched, with the parts of it that live in separate packages (its spec, its handler and the handler's tests, its SDK request) brought together, matched by path the way the checkout's route view matches them (`routes/<stem>.yaml`, `handlers/<stem>.ts`, `requests/<stem>.ts`).

##### review-bundle-route.description

> **description**: `string` \| `null`

###### Description

The operation's description in the spec: the route's documentation.

##### review-bundle-route.files

> **files**: `string`[]

###### Description

Repo-relative paths of the bundle's files that make up the route, in reading order: the spec, the handler, its tests, the request (and its fake).

##### review-bundle-route.method

> **method**: `string`

###### Description

Upper case.

###### Example

```ts
POST;
```

##### review-bundle-route.operation\_id

> **operation\_id**: `string`

###### Example

```ts
createReviewComment;
```

##### review-bundle-route.path

> **path**: `string`

###### Example

```ts
/review/cemmnost;
```

##### review-bundle-route.request\_schemas

> **request\_schemas**: `string`[]

###### Description

Named schemas in its request body.

##### review-bundle-route.response\_schemas

> **response\_schemas**: `string`[]

###### Description

Named schemas in its success responses.

##### review-bundle-route.spec\_package

> **spec\_package**: `string`

###### Description

The spec package declaring it.

###### Example

```ts
@saflib/dev-site-spec
```

##### review-bundle-route.summary

> **summary**: `string` \| `null`

##### review-bundle-route.used\_by

> **used\_by**: `object`[]

###### Description

Files (outside tests) that import its SDK request.

#### review-change-counts

> **review-change-counts**: `object`

##### review-change-counts.added

> **added**: `number`

##### review-change-counts.changed

> **changed**: `number`

##### review-change-counts.moved

> **moved**: `number`

##### review-change-counts.removed

> **removed**: `number`

#### review-comment

> **review-comment**: `object`

##### Description

A reviewer's comment on one bundle of a branch's review narrative. Kept apart from the narrative, so the author rewriting it keeps them.

##### review-comment.body

> **body**: `string`

###### Description

Markdown.

##### review-comment.created\_at

> **created\_at**: `string`

Format: date-time

##### review-comment.id

> **id**: `string`

#### review-commit

> **review-commit**: `object`

##### Description

One commit on the reviewed branch.

##### review-commit.authored\_at

> **authored\_at**: `string`

##### review-commit.files

> **files**: `number`

###### Description

Files it changed.

##### review-commit.hash

> **hash**: `string`

##### review-commit.subject

> **subject**: `string`

#### review-file

> **review-file**: `object`

##### Description

A file the branch changed.

##### review-file.added\_lines

> **added\_lines**: `number` \| `null`

##### review-file.generated?

> `optional` **generated?**: `boolean`

###### Description

Generated output; left out of line totals.

##### review-file.old\_path?

> `optional` **old\_path?**: `string`

##### review-file.path

> **path**: `string`

##### review-file.removed\_lines

> **removed\_lines**: `number` \| `null`

##### review-file.status

> **status**: `"added"` \| `"modified"` \| `"removed"` \| `"renamed"`

#### review-item

> **review-item**: `object`

##### Description

One change in a branch, computed from the code. `id` is stable across commits (kind, package and name), so notes and review marks can refer to it.

##### review-item.after

> **after**: \{ `body`: `string` \| `null`; `doc`: `string` \| `null`; `end_line`: `number` \| `null`; `entry_points`: `string`[]; `file_path`: `string` \| `null`; `fingerprint`: `string`; `kind`: `string` \| `null`; `line`: `number` \| `null`; `title`: `string` \| `null`; \} \| `null`

###### Union Members

###### Type Literal

\{ `body`: `string` \| `null`; `doc`: `string` \| `null`; `end_line`: `number` \| `null`; `entry_points`: `string`[]; `file_path`: `string` \| `null`; `fingerprint`: `string`; `kind`: `string` \| `null`; `line`: `number` \| `null`; `title`: `string` \| `null`; \}

###### body

> **body**: `string` \| `null`

###### Description

The full contract compared for changes (surface, YAML, SQL, definition).

###### doc

> **doc**: `string` \| `null`

###### end\_line

> **end\_line**: `number` \| `null`

###### entry\_points

> **entry\_points**: `string`[]

###### Description

Package entry points that expose it; empty when internal.

###### file\_path

> **file\_path**: `string` \| `null`

###### Description

Repo-relative file.

###### fingerprint

> **fingerprint**: `string`

###### Description

Hash of the reviewable content.

###### kind

> **kind**: `string` \| `null`

###### Description

Export kind (`function`, `interface`, …) or other subtype.

###### line

> **line**: `number` \| `null`

###### title

> **title**: `string` \| `null`

###### Description

Short display, e.g. a signature, `POST /path` or a column definition.

---

`null`

##### review-item.before

> **before**: \{ `body`: `string` \| `null`; `doc`: `string` \| `null`; `end_line`: `number` \| `null`; `entry_points`: `string`[]; `file_path`: `string` \| `null`; `fingerprint`: `string`; `kind`: `string` \| `null`; `line`: `number` \| `null`; `title`: `string` \| `null`; \} \| `null`

###### Union Members

###### Type Literal

\{ `body`: `string` \| `null`; `doc`: `string` \| `null`; `end_line`: `number` \| `null`; `entry_points`: `string`[]; `file_path`: `string` \| `null`; `fingerprint`: `string`; `kind`: `string` \| `null`; `line`: `number` \| `null`; `title`: `string` \| `null`; \}

###### body

> **body**: `string` \| `null`

###### Description

The full contract compared for changes (surface, YAML, SQL, definition).

###### doc

> **doc**: `string` \| `null`

###### end\_line

> **end\_line**: `number` \| `null`

###### entry\_points

> **entry\_points**: `string`[]

###### Description

Package entry points that expose it; empty when internal.

###### file\_path

> **file\_path**: `string` \| `null`

###### Description

Repo-relative file.

###### fingerprint

> **fingerprint**: `string`

###### Description

Hash of the reviewable content.

###### kind

> **kind**: `string` \| `null`

###### Description

Export kind (`function`, `interface`, …) or other subtype.

###### line

> **line**: `number` \| `null`

###### title

> **title**: `string` \| `null`

###### Description

Short display, e.g. a signature, `POST /path` or a column definition.

---

`null`

##### review-item.behaviors?

> `optional` **behaviors?**: `object`[]

##### review-item.change

> **change**: `"added"` \| `"removed"` \| `"changed"` \| `"moved"`

##### review-item.changed

> **changed**: `string`[]

###### Description

For `changed`, which parts (`contract`, `doc`, `visibility`).

##### review-item.commits?

> `optional` **commits?**: `string`[]

###### Description

Hashes of the branch commits that changed it, oldest first.

##### review-item.covers?

> `optional` **covers?**: `string`

###### Description

Tests and generated reference pages: the id of the symbol they're about (the review shows them inside it).

##### review-item.doc\_findings?

> `optional` **doc\_findings?**: `string`[]

###### Description

Public symbols, where its docs fall short (no doc comment; docs mention it but weren't updated).

##### review-item.doc\_mentions?

> `optional` **doc\_mentions?**: `string`[]

###### Description

Symbols: ids of changed written docs that mention it.

##### review-item.id

> **id**: `string`

###### Example

```ts
export:@saflib/ops-http:runBackup
```

##### review-item.kind

> **kind**: `"test"` \| `"export"` \| `"cli"` \| `"route"` \| `"schema"` \| `"table"` \| `"column"` \| `"migration"` \| `"dependency"` \| `"doc"`

##### review-item.moved\_from?

> `optional` **moved\_from?**: `string`

##### review-item.moved\_to?

> `optional` **moved\_to?**: `string`

##### review-item.name

> **name**: `string`

##### review-item.package\_name

> **package\_name**: `string`

##### review-item.parent?

> `optional` **parent?**: `string`

###### Description

Columns: the table's item id; a component's props: the component's.

##### review-item.section

> **section**: `"interface"` \| `"data-model"` \| `"docs"` \| `"internals"` \| `"behaviors"` \| `"dependencies"`

##### review-item.used\_by?

> `optional` **used\_by?**: `object`

###### Description

Exports at head, where they're used (pages, API handlers, jobs, CLI commands), and whether the template (base) reaches them.

##### review-item.used\_by.entries

> **entries**: `object`[]

##### review-item.used\_by.external

> **external**: `number`

###### Description

Non-test files in other packages that import it directly.

##### review-item.used\_by.files

> **files**: `number`

###### Description

Files that use it, directly or not.

##### review-item.used\_by.in\_base

> **in\_base**: `boolean`

##### review-item.used\_by.package\_used\_by\_base

> **package\_used\_by\_base**: `boolean`

###### Description

Whether base depends on its package at all.

##### review-item.used\_by.unused\_outside

> **unused\_outside**: `boolean`

###### Description

Public, but nothing outside its package imports it: a candidate to stop exporting (move it under internal/). Not set for apps, test helpers or workflow and config entry points.

##### review-item.violation?

> `optional` **violation?**: `string`

###### Description

Dependencies: the layer rule it breaks at head.

#### review-item-side

> **review-item-side**: `object`

##### Description

One side (base or head) of a branch review item.

##### review-item-side.body

> **body**: `string` \| `null`

###### Description

The full contract compared for changes (surface, YAML, SQL, definition).

##### review-item-side.doc

> **doc**: `string` \| `null`

##### review-item-side.end\_line

> **end\_line**: `number` \| `null`

##### review-item-side.entry\_points

> **entry\_points**: `string`[]

###### Description

Package entry points that expose it; empty when internal.

##### review-item-side.file\_path

> **file\_path**: `string` \| `null`

###### Description

Repo-relative file.

##### review-item-side.fingerprint

> **fingerprint**: `string`

###### Description

Hash of the reviewable content.

##### review-item-side.kind

> **kind**: `string` \| `null`

###### Description

Export kind (`function`, `interface`, …) or other subtype.

##### review-item-side.line

> **line**: `number` \| `null`

##### review-item-side.title

> **title**: `string` \| `null`

###### Description

Short display, e.g. a signature, `POST /path` or a column definition.

#### review-narrative

> **review-narrative**: `object`

##### Description

The author's account of a branch for review (the PR description), and its bundles.

##### review-narrative.base

> **base**: `string`

##### review-narrative.branch

> **branch**: `string`

##### review-narrative.bundles

> **bundles**: `object`[]

##### review-narrative.markdown

> **markdown**: `string`

###### Description

The whole narrative in its authoring format.

##### review-narrative.overview

> **overview**: `string`

###### Description

Markdown.

##### review-narrative.title

> **title**: `string`

##### review-narrative.updated\_at

> **updated\_at**: `string`

Format: date-time

#### review-package

> **review-package**: `object`

##### Description

One package's row in a branch review.

##### review-package.change

> **change**: `"added"` \| `"removed"` \| `"changed"`

##### review-package.counts

> **counts**: `object`

##### review-package.counts.behaviors

> **behaviors**: `object`

##### review-package.counts.behaviors.added

> **added**: `number`

##### review-package.counts.behaviors.changed

> **changed**: `number`

##### review-package.counts.behaviors.moved

> **moved**: `number`

##### review-package.counts.behaviors.removed

> **removed**: `number`

##### review-package.counts.data\_model

> **data\_model**: `object`

##### review-package.counts.data\_model.added

> **added**: `number`

##### review-package.counts.data\_model.changed

> **changed**: `number`

##### review-package.counts.data\_model.moved

> **moved**: `number`

##### review-package.counts.data\_model.removed

> **removed**: `number`

##### review-package.counts.dependencies

> **dependencies**: `object`

##### review-package.counts.dependencies.added

> **added**: `number`

##### review-package.counts.dependencies.changed

> **changed**: `number`

##### review-package.counts.dependencies.moved

> **moved**: `number`

##### review-package.counts.dependencies.removed

> **removed**: `number`

##### review-package.counts.docs

> **docs**: `object`

###### Description

The package's own written docs (not shared feature docs or the generated reference).

##### review-package.counts.docs.added

> **added**: `number`

##### review-package.counts.docs.changed

> **changed**: `number`

##### review-package.counts.docs.moved

> **moved**: `number`

##### review-package.counts.docs.removed

> **removed**: `number`

##### review-package.counts.interface

> **interface**: `object`

##### review-package.counts.interface.added

> **added**: `number`

##### review-package.counts.interface.changed

> **changed**: `number`

##### review-package.counts.interface.moved

> **moved**: `number`

##### review-package.counts.interface.removed

> **removed**: `number`

##### review-package.counts.internals

> **internals**: `object`

##### review-package.counts.internals.added

> **added**: `number`

##### review-package.counts.internals.changed

> **changed**: `number`

##### review-package.counts.internals.moved

> **moved**: `number`

##### review-package.counts.internals.removed

> **removed**: `number`

##### review-package.description

> **description**: `string` \| `null`

##### review-package.directory

> **directory**: `string`

##### review-package.doc\_findings

> **doc\_findings**: `string`[]

###### Description

Package-level doc gaps (reference docs missing or older than the last public change; written docs).

##### review-package.files

> **files**: `object`

##### review-package.files.added\_lines

> **added\_lines**: `number`

##### review-package.files.changed

> **changed**: `number`

##### review-package.files.removed\_lines

> **removed\_lines**: `number`

##### review-package.kind

> **kind**: `string`

##### review-package.package\_name

> **package\_name**: `string`

##### review-package.symbol\_doc\_findings

> **symbol\_doc\_findings**: `number`

###### Description

Public symbols with doc findings.

##### review-package.used\_by\_base

> **used\_by\_base**: `boolean` \| `null`

###### Description

Packages outside the template, whether base depends on it (directly or through others); null for base's own.

##### review-package.violations

> **violations**: `number`

###### Description

Layer rule breaks from this package at head.

#### review-question

> **review-question**: `object`

##### Description

A question the branch's author poses in a bundle, for the reviewer to answer inline. Multiple choice when it has options (exactly one is the current state, so the bundle's summary describes things as they are); free-form when it has none.

##### review-question.answer

> **answer**: \{ `answered_at`: `string`; `choice`: `string` \| `null`; `text`: `string` \| `null`; \} \| `null`

###### Union Members

###### Type Literal

\{ `answered_at`: `string`; `choice`: `string` \| `null`; `text`: `string` \| `null`; \}

###### answered\_at

> **answered\_at**: `string`

Format: date-time

###### choice

> **choice**: `string` \| `null`

###### Description

The chosen option's id (multiple choice).

###### text

> **text**: `string` \| `null`

###### Description

Free text: the answer to a free-form question, or a note with a choice.

---

`null`

###### Description

The reviewer's answer, or null.

##### review-question.context

> **context**: `string`

###### Description

Markdown: what the reviewer needs to answer it. Empty when there's none.

##### review-question.current\_text

> **current\_text**: `string` \| `null`

###### Description

For a free-form question, how things are now, once the author has settled it; null until then.

##### review-question.id

> **id**: `string`

###### Description

Stable id within the bundle (from the authoring format's `{#id}`, or the prompt).

###### Example

```ts
seal - mount;
```

##### review-question.options

> **options**: `object`[]

###### Description

The choices; empty for a free-form question.

##### review-question.prompt

> **prompt**: `string`

###### Description

The question.

###### Example

```ts
Should POST /audit-logs/seal always be mounted?
```

##### review-question.status

> **status**: `"changed"` \| `"unanswered"` \| `"settled"` \| `"waiting"`

###### Description

unanswered: no answer yet. settled: the chosen option is the current one. waiting: answered, and the author hasn't changed the question since. changed: the author changed the question since it was answered (look again).

#### ReviewBehavior

> **ReviewBehavior**: `object`

##### ReviewBehavior.change

> **change**: `"added"` \| `"removed"` \| `"unchanged"`

##### ReviewBehavior.file\_path

> **file\_path**: `string`

##### ReviewBehavior.line

> **line**: `number` \| `null`

##### ReviewBehavior.name

> **name**: `string`

#### ReviewBundle

> **ReviewBundle**: `object`

##### ReviewBundle.comments

> **comments**: `object`[]

###### Description

The reviewer's comments on it, oldest first.

##### ReviewBundle.commits

> **commits**: `string`[]

###### Description

Full commit hashes, oldest first.

##### ReviewBundle.kind

> **kind**: `"feature"` \| `"fix"` \| `"refactor"` \| `"chore"`

##### ReviewBundle.questions

> **questions**: `object`[]

###### Description

Questions for the reviewer, in order.

##### ReviewBundle.slug

> **slug**: `string`

###### Description

Stable id within the branch.

##### ReviewBundle.summary

> **summary**: `string`

###### Description

Markdown: what it does and why.

##### ReviewBundle.title

> **title**: `string`

#### ReviewBundleRoute

> **ReviewBundleRoute**: `object`

##### ReviewBundleRoute.description

> **description**: `string` \| `null`

###### Description

The operation's description in the spec: the route's documentation.

##### ReviewBundleRoute.files

> **files**: `string`[]

###### Description

Repo-relative paths of the bundle's files that make up the route, in reading order: the spec, the handler, its tests, the request (and its fake).

##### ReviewBundleRoute.method

> **method**: `string`

###### Description

Upper case.

###### Example

```ts
POST;
```

##### ReviewBundleRoute.operation\_id

> **operation\_id**: `string`

###### Example

```ts
createReviewComment;
```

##### ReviewBundleRoute.path

> **path**: `string`

###### Example

```ts
/review/cemmnost;
```

##### ReviewBundleRoute.request\_schemas

> **request\_schemas**: `string`[]

###### Description

Named schemas in its request body.

##### ReviewBundleRoute.response\_schemas

> **response\_schemas**: `string`[]

###### Description

Named schemas in its success responses.

##### ReviewBundleRoute.spec\_package

> **spec\_package**: `string`

###### Description

The spec package declaring it.

###### Example

```ts
@saflib/dev-site-spec
```

##### ReviewBundleRoute.summary

> **summary**: `string` \| `null`

##### ReviewBundleRoute.used\_by

> **used\_by**: `object`[]

###### Description

Files (outside tests) that import its SDK request.

#### ReviewChangeCounts

> **ReviewChangeCounts**: `object`

##### ReviewChangeCounts.added

> **added**: `number`

##### ReviewChangeCounts.changed

> **changed**: `number`

##### ReviewChangeCounts.moved

> **moved**: `number`

##### ReviewChangeCounts.removed

> **removed**: `number`

#### ReviewComment

> **ReviewComment**: `object`

##### ReviewComment.body

> **body**: `string`

###### Description

Markdown.

##### ReviewComment.created\_at

> **created\_at**: `string`

Format: date-time

##### ReviewComment.id

> **id**: `string`

#### ReviewCommit

> **ReviewCommit**: `object`

##### ReviewCommit.authored\_at

> **authored\_at**: `string`

##### ReviewCommit.files

> **files**: `number`

###### Description

Files it changed.

##### ReviewCommit.hash

> **hash**: `string`

##### ReviewCommit.subject

> **subject**: `string`

#### ReviewFile

> **ReviewFile**: `object`

##### ReviewFile.added\_lines

> **added\_lines**: `number` \| `null`

##### ReviewFile.generated?

> `optional` **generated?**: `boolean`

###### Description

Generated output; left out of line totals.

##### ReviewFile.old\_path?

> `optional` **old\_path?**: `string`

##### ReviewFile.path

> **path**: `string`

##### ReviewFile.removed\_lines

> **removed\_lines**: `number` \| `null`

##### ReviewFile.status

> **status**: `"added"` \| `"modified"` \| `"removed"` \| `"renamed"`

#### ReviewItem

> **ReviewItem**: `object`

##### ReviewItem.after

> **after**: \{ `body`: `string` \| `null`; `doc`: `string` \| `null`; `end_line`: `number` \| `null`; `entry_points`: `string`[]; `file_path`: `string` \| `null`; `fingerprint`: `string`; `kind`: `string` \| `null`; `line`: `number` \| `null`; `title`: `string` \| `null`; \} \| `null`

###### Union Members

###### Type Literal

\{ `body`: `string` \| `null`; `doc`: `string` \| `null`; `end_line`: `number` \| `null`; `entry_points`: `string`[]; `file_path`: `string` \| `null`; `fingerprint`: `string`; `kind`: `string` \| `null`; `line`: `number` \| `null`; `title`: `string` \| `null`; \}

###### body

> **body**: `string` \| `null`

###### Description

The full contract compared for changes (surface, YAML, SQL, definition).

###### doc

> **doc**: `string` \| `null`

###### end\_line

> **end\_line**: `number` \| `null`

###### entry\_points

> **entry\_points**: `string`[]

###### Description

Package entry points that expose it; empty when internal.

###### file\_path

> **file\_path**: `string` \| `null`

###### Description

Repo-relative file.

###### fingerprint

> **fingerprint**: `string`

###### Description

Hash of the reviewable content.

###### kind

> **kind**: `string` \| `null`

###### Description

Export kind (`function`, `interface`, …) or other subtype.

###### line

> **line**: `number` \| `null`

###### title

> **title**: `string` \| `null`

###### Description

Short display, e.g. a signature, `POST /path` or a column definition.

---

`null`

##### ReviewItem.before

> **before**: \{ `body`: `string` \| `null`; `doc`: `string` \| `null`; `end_line`: `number` \| `null`; `entry_points`: `string`[]; `file_path`: `string` \| `null`; `fingerprint`: `string`; `kind`: `string` \| `null`; `line`: `number` \| `null`; `title`: `string` \| `null`; \} \| `null`

###### Union Members

###### Type Literal

\{ `body`: `string` \| `null`; `doc`: `string` \| `null`; `end_line`: `number` \| `null`; `entry_points`: `string`[]; `file_path`: `string` \| `null`; `fingerprint`: `string`; `kind`: `string` \| `null`; `line`: `number` \| `null`; `title`: `string` \| `null`; \}

###### body

> **body**: `string` \| `null`

###### Description

The full contract compared for changes (surface, YAML, SQL, definition).

###### doc

> **doc**: `string` \| `null`

###### end\_line

> **end\_line**: `number` \| `null`

###### entry\_points

> **entry\_points**: `string`[]

###### Description

Package entry points that expose it; empty when internal.

###### file\_path

> **file\_path**: `string` \| `null`

###### Description

Repo-relative file.

###### fingerprint

> **fingerprint**: `string`

###### Description

Hash of the reviewable content.

###### kind

> **kind**: `string` \| `null`

###### Description

Export kind (`function`, `interface`, …) or other subtype.

###### line

> **line**: `number` \| `null`

###### title

> **title**: `string` \| `null`

###### Description

Short display, e.g. a signature, `POST /path` or a column definition.

---

`null`

##### ReviewItem.behaviors?

> `optional` **behaviors?**: `object`[]

##### ReviewItem.change

> **change**: `"added"` \| `"removed"` \| `"changed"` \| `"moved"`

##### ReviewItem.changed

> **changed**: `string`[]

###### Description

For `changed`, which parts (`contract`, `doc`, `visibility`).

##### ReviewItem.commits?

> `optional` **commits?**: `string`[]

###### Description

Hashes of the branch commits that changed it, oldest first.

##### ReviewItem.covers?

> `optional` **covers?**: `string`

###### Description

Tests and generated reference pages: the id of the symbol they're about (the review shows them inside it).

##### ReviewItem.doc\_findings?

> `optional` **doc\_findings?**: `string`[]

###### Description

Public symbols, where its docs fall short (no doc comment; docs mention it but weren't updated).

##### ReviewItem.doc\_mentions?

> `optional` **doc\_mentions?**: `string`[]

###### Description

Symbols: ids of changed written docs that mention it.

##### ReviewItem.id

> **id**: `string`

###### Example

```ts
export:@saflib/ops-http:runBackup
```

##### ReviewItem.kind

> **kind**: `"test"` \| `"export"` \| `"cli"` \| `"route"` \| `"schema"` \| `"table"` \| `"column"` \| `"migration"` \| `"dependency"` \| `"doc"`

##### ReviewItem.moved\_from?

> `optional` **moved\_from?**: `string`

##### ReviewItem.moved\_to?

> `optional` **moved\_to?**: `string`

##### ReviewItem.name

> **name**: `string`

##### ReviewItem.package\_name

> **package\_name**: `string`

##### ReviewItem.parent?

> `optional` **parent?**: `string`

###### Description

Columns: the table's item id; a component's props: the component's.

##### ReviewItem.section

> **section**: `"interface"` \| `"data-model"` \| `"docs"` \| `"internals"` \| `"behaviors"` \| `"dependencies"`

##### ReviewItem.used\_by?

> `optional` **used\_by?**: `object`

###### Description

Exports at head, where they're used (pages, API handlers, jobs, CLI commands), and whether the template (base) reaches them.

##### ReviewItem.used\_by.entries

> **entries**: `object`[]

##### ReviewItem.used\_by.external

> **external**: `number`

###### Description

Non-test files in other packages that import it directly.

##### ReviewItem.used\_by.files

> **files**: `number`

###### Description

Files that use it, directly or not.

##### ReviewItem.used\_by.in\_base

> **in\_base**: `boolean`

##### ReviewItem.used\_by.package\_used\_by\_base

> **package\_used\_by\_base**: `boolean`

###### Description

Whether base depends on its package at all.

##### ReviewItem.used\_by.unused\_outside

> **unused\_outside**: `boolean`

###### Description

Public, but nothing outside its package imports it: a candidate to stop exporting (move it under internal/). Not set for apps, test helpers or workflow and config entry points.

##### ReviewItem.violation?

> `optional` **violation?**: `string`

###### Description

Dependencies: the layer rule it breaks at head.

#### ReviewItemSide

> **ReviewItemSide**: `object`

##### ReviewItemSide.body

> **body**: `string` \| `null`

###### Description

The full contract compared for changes (surface, YAML, SQL, definition).

##### ReviewItemSide.doc

> **doc**: `string` \| `null`

##### ReviewItemSide.end\_line

> **end\_line**: `number` \| `null`

##### ReviewItemSide.entry\_points

> **entry\_points**: `string`[]

###### Description

Package entry points that expose it; empty when internal.

##### ReviewItemSide.file\_path

> **file\_path**: `string` \| `null`

###### Description

Repo-relative file.

##### ReviewItemSide.fingerprint

> **fingerprint**: `string`

###### Description

Hash of the reviewable content.

##### ReviewItemSide.kind

> **kind**: `string` \| `null`

###### Description

Export kind (`function`, `interface`, …) or other subtype.

##### ReviewItemSide.line

> **line**: `number` \| `null`

##### ReviewItemSide.title

> **title**: `string` \| `null`

###### Description

Short display, e.g. a signature, `POST /path` or a column definition.

#### ReviewNarrative

> **ReviewNarrative**: `object`

##### ReviewNarrative.base

> **base**: `string`

##### ReviewNarrative.branch

> **branch**: `string`

##### ReviewNarrative.bundles

> **bundles**: `object`[]

##### ReviewNarrative.markdown

> **markdown**: `string`

###### Description

The whole narrative in its authoring format.

##### ReviewNarrative.overview

> **overview**: `string`

###### Description

Markdown.

##### ReviewNarrative.title

> **title**: `string`

##### ReviewNarrative.updated\_at

> **updated\_at**: `string`

Format: date-time

#### ReviewPackage

> **ReviewPackage**: `object`

##### ReviewPackage.change

> **change**: `"added"` \| `"removed"` \| `"changed"`

##### ReviewPackage.counts

> **counts**: `object`

##### ReviewPackage.counts.behaviors

> **behaviors**: `object`

##### ReviewPackage.counts.behaviors.added

> **added**: `number`

##### ReviewPackage.counts.behaviors.changed

> **changed**: `number`

##### ReviewPackage.counts.behaviors.moved

> **moved**: `number`

##### ReviewPackage.counts.behaviors.removed

> **removed**: `number`

##### ReviewPackage.counts.data\_model

> **data\_model**: `object`

##### ReviewPackage.counts.data\_model.added

> **added**: `number`

##### ReviewPackage.counts.data\_model.changed

> **changed**: `number`

##### ReviewPackage.counts.data\_model.moved

> **moved**: `number`

##### ReviewPackage.counts.data\_model.removed

> **removed**: `number`

##### ReviewPackage.counts.dependencies

> **dependencies**: `object`

##### ReviewPackage.counts.dependencies.added

> **added**: `number`

##### ReviewPackage.counts.dependencies.changed

> **changed**: `number`

##### ReviewPackage.counts.dependencies.moved

> **moved**: `number`

##### ReviewPackage.counts.dependencies.removed

> **removed**: `number`

##### ReviewPackage.counts.docs

> **docs**: `object`

###### Description

The package's own written docs (not shared feature docs or the generated reference).

##### ReviewPackage.counts.docs.added

> **added**: `number`

##### ReviewPackage.counts.docs.changed

> **changed**: `number`

##### ReviewPackage.counts.docs.moved

> **moved**: `number`

##### ReviewPackage.counts.docs.removed

> **removed**: `number`

##### ReviewPackage.counts.interface

> **interface**: `object`

##### ReviewPackage.counts.interface.added

> **added**: `number`

##### ReviewPackage.counts.interface.changed

> **changed**: `number`

##### ReviewPackage.counts.interface.moved

> **moved**: `number`

##### ReviewPackage.counts.interface.removed

> **removed**: `number`

##### ReviewPackage.counts.internals

> **internals**: `object`

##### ReviewPackage.counts.internals.added

> **added**: `number`

##### ReviewPackage.counts.internals.changed

> **changed**: `number`

##### ReviewPackage.counts.internals.moved

> **moved**: `number`

##### ReviewPackage.counts.internals.removed

> **removed**: `number`

##### ReviewPackage.description

> **description**: `string` \| `null`

##### ReviewPackage.directory

> **directory**: `string`

##### ReviewPackage.doc\_findings

> **doc\_findings**: `string`[]

###### Description

Package-level doc gaps (reference docs missing or older than the last public change; written docs).

##### ReviewPackage.files

> **files**: `object`

##### ReviewPackage.files.added\_lines

> **added\_lines**: `number`

##### ReviewPackage.files.changed

> **changed**: `number`

##### ReviewPackage.files.removed\_lines

> **removed\_lines**: `number`

##### ReviewPackage.kind

> **kind**: `string`

##### ReviewPackage.package\_name

> **package\_name**: `string`

##### ReviewPackage.symbol\_doc\_findings

> **symbol\_doc\_findings**: `number`

###### Description

Public symbols with doc findings.

##### ReviewPackage.used\_by\_base

> **used\_by\_base**: `boolean` \| `null`

###### Description

Packages outside the template, whether base depends on it (directly or through others); null for base's own.

##### ReviewPackage.violations

> **violations**: `number`

###### Description

Layer rule breaks from this package at head.

#### ReviewQuestion

> **ReviewQuestion**: `object`

##### ReviewQuestion.answer

> **answer**: \{ `answered_at`: `string`; `choice`: `string` \| `null`; `text`: `string` \| `null`; \} \| `null`

###### Union Members

###### Type Literal

\{ `answered_at`: `string`; `choice`: `string` \| `null`; `text`: `string` \| `null`; \}

###### answered\_at

> **answered\_at**: `string`

Format: date-time

###### choice

> **choice**: `string` \| `null`

###### Description

The chosen option's id (multiple choice).

###### text

> **text**: `string` \| `null`

###### Description

Free text: the answer to a free-form question, or a note with a choice.

---

`null`

###### Description

The reviewer's answer, or null.

##### ReviewQuestion.context

> **context**: `string`

###### Description

Markdown: what the reviewer needs to answer it. Empty when there's none.

##### ReviewQuestion.current\_text

> **current\_text**: `string` \| `null`

###### Description

For a free-form question, how things are now, once the author has settled it; null until then.

##### ReviewQuestion.id

> **id**: `string`

###### Description

Stable id within the bundle (from the authoring format's `{#id}`, or the prompt).

###### Example

```ts
seal - mount;
```

##### ReviewQuestion.options

> **options**: `object`[]

###### Description

The choices; empty for a free-form question.

##### ReviewQuestion.prompt

> **prompt**: `string`

###### Description

The question.

###### Example

```ts
Should POST /audit-logs/seal always be mounted?
```

##### ReviewQuestion.status

> **status**: `"changed"` \| `"unanswered"` \| `"settled"` \| `"waiting"`

###### Description

unanswered: no answer yet. settled: the chosen option is the current one. waiting: answered, and the author hasn't changed the question since. changed: the author changed the question since it was answered (look again).

#### scan-job

> **scan-job**: `object`

##### Description

A background scan. Jobs run one at a time in a worker thread; the queue lives in server memory, so a restart drops queued jobs.

##### scan-job.commit\_hash?

> `optional` **commit\_hash?**: `string`

###### Description

The one commit requested, when the job targets a single commit.

##### scan-job.created\_at

> **created\_at**: `string`

Format: date-time

##### scan-job.error?

> `optional` **error?**: `string`

###### Description

Set when failed — a git error or the first commit that failed analysis.

##### scan-job.finished\_at?

> `optional` **finished\_at?**: `string`

Format: date-time

##### scan-job.id

> **id**: `string`

##### scan-job.limit?

> `optional` **limit?**: `number`

###### Description

Max new mainline commits, for history scans.

##### scan-job.progress?

> `optional` **progress?**: `object`

##### scan-job.progress.commit\_count

> **commit\_count**: `number`

###### Description

Commits this job analyzes.

##### scan-job.progress.commit\_hash

> **commit\_hash**: `string`

###### Description

Commit being analyzed.

##### scan-job.progress.commit\_index

> **commit\_index**: `number`

###### Description

1-based position of this commit in the job.

##### scan-job.progress.done

> **done**: `number`

###### Description

Units done in this phase (files parsed, packages checked); 0 when not counted.

##### scan-job.progress.fraction

> **fraction**: `number`

###### Description

Overall job progress.

##### scan-job.progress.phase

> **phase**: `"list-files"` \| `"parse-sources"` \| `"measure-packages"` \| `"check-issues"` \| `"save"`

##### scan-job.progress.phase\_count

> **phase\_count**: `number`

##### scan-job.progress.phase\_index

> **phase\_index**: `number`

###### Description

1-based position of `phase` among the phases.

##### scan-job.progress.phase\_label

> **phase\_label**: `string`

###### Description

Human-readable phase name, e.g. "Checking package issues".

##### scan-job.progress.total

> **total**: `number`

###### Description

Units in this phase; 0 when not counted.

##### scan-job.result?

> `optional` **result?**: `object`

##### scan-job.result.failed

> **failed**: `object`[]

###### Description

Commits whose analysis failed.

##### scan-job.result.scanned

> **scanned**: `string`[]

###### Description

Commit hashes newly analyzed and stored.

##### scan-job.result.skipped

> **skipped**: `string`[]

###### Description

Commit hashes already present (no re-analysis).

##### scan-job.started\_at?

> `optional` **started\_at?**: `string`

Format: date-time

##### scan-job.status

> **status**: `"complete"` \| `"failed"` \| `"queued"` \| `"running"`

#### scan-progress

> **scan-progress**: `object`

##### Description

Where a running scan job is: which commit, which phase, and how far through that phase. `fraction` is the whole job's progress for a determinate bar.

##### scan-progress.commit\_count

> **commit\_count**: `number`

###### Description

Commits this job analyzes.

##### scan-progress.commit\_hash

> **commit\_hash**: `string`

###### Description

Commit being analyzed.

##### scan-progress.commit\_index

> **commit\_index**: `number`

###### Description

1-based position of this commit in the job.

##### scan-progress.done

> **done**: `number`

###### Description

Units done in this phase (files parsed, packages checked); 0 when not counted.

##### scan-progress.fraction

> **fraction**: `number`

###### Description

Overall job progress.

##### scan-progress.phase

> **phase**: `"list-files"` \| `"parse-sources"` \| `"measure-packages"` \| `"check-issues"` \| `"save"`

##### scan-progress.phase\_count

> **phase\_count**: `number`

##### scan-progress.phase\_index

> **phase\_index**: `number`

###### Description

1-based position of `phase` among the phases.

##### scan-progress.phase\_label

> **phase\_label**: `string`

###### Description

Human-readable phase name, e.g. "Checking package issues".

##### scan-progress.total

> **total**: `number`

###### Description

Units in this phase; 0 when not counted.

#### scan-result

> **scan-result**: `object`

##### Description

Which commits a scan job analyzed, skipped, or failed on.

##### scan-result.failed

> **failed**: `object`[]

###### Description

Commits whose analysis failed.

##### scan-result.scanned

> **scanned**: `string`[]

###### Description

Commit hashes newly analyzed and stored.

##### scan-result.skipped

> **skipped**: `string`[]

###### Description

Commit hashes already present (no re-analysis).

#### ScanJob

> **ScanJob**: `object`

##### ScanJob.commit\_hash?

> `optional` **commit\_hash?**: `string`

###### Description

The one commit requested, when the job targets a single commit.

##### ScanJob.created\_at

> **created\_at**: `string`

Format: date-time

##### ScanJob.error?

> `optional` **error?**: `string`

###### Description

Set when failed — a git error or the first commit that failed analysis.

##### ScanJob.finished\_at?

> `optional` **finished\_at?**: `string`

Format: date-time

##### ScanJob.id

> **id**: `string`

##### ScanJob.limit?

> `optional` **limit?**: `number`

###### Description

Max new mainline commits, for history scans.

##### ScanJob.progress?

> `optional` **progress?**: `object`

##### ScanJob.progress.commit\_count

> **commit\_count**: `number`

###### Description

Commits this job analyzes.

##### ScanJob.progress.commit\_hash

> **commit\_hash**: `string`

###### Description

Commit being analyzed.

##### ScanJob.progress.commit\_index

> **commit\_index**: `number`

###### Description

1-based position of this commit in the job.

##### ScanJob.progress.done

> **done**: `number`

###### Description

Units done in this phase (files parsed, packages checked); 0 when not counted.

##### ScanJob.progress.fraction

> **fraction**: `number`

###### Description

Overall job progress.

##### ScanJob.progress.phase

> **phase**: `"list-files"` \| `"parse-sources"` \| `"measure-packages"` \| `"check-issues"` \| `"save"`

##### ScanJob.progress.phase\_count

> **phase\_count**: `number`

##### ScanJob.progress.phase\_index

> **phase\_index**: `number`

###### Description

1-based position of `phase` among the phases.

##### ScanJob.progress.phase\_label

> **phase\_label**: `string`

###### Description

Human-readable phase name, e.g. "Checking package issues".

##### ScanJob.progress.total

> **total**: `number`

###### Description

Units in this phase; 0 when not counted.

##### ScanJob.result?

> `optional` **result?**: `object`

##### ScanJob.result.failed

> **failed**: `object`[]

###### Description

Commits whose analysis failed.

##### ScanJob.result.scanned

> **scanned**: `string`[]

###### Description

Commit hashes newly analyzed and stored.

##### ScanJob.result.skipped

> **skipped**: `string`[]

###### Description

Commit hashes already present (no re-analysis).

##### ScanJob.started\_at?

> `optional` **started\_at?**: `string`

Format: date-time

##### ScanJob.status

> **status**: `"complete"` \| `"failed"` \| `"queued"` \| `"running"`

#### ScanProgress

> **ScanProgress**: `object`

##### ScanProgress.commit\_count

> **commit\_count**: `number`

###### Description

Commits this job analyzes.

##### ScanProgress.commit\_hash

> **commit\_hash**: `string`

###### Description

Commit being analyzed.

##### ScanProgress.commit\_index

> **commit\_index**: `number`

###### Description

1-based position of this commit in the job.

##### ScanProgress.done

> **done**: `number`

###### Description

Units done in this phase (files parsed, packages checked); 0 when not counted.

##### ScanProgress.fraction

> **fraction**: `number`

###### Description

Overall job progress.

##### ScanProgress.phase

> **phase**: `"list-files"` \| `"parse-sources"` \| `"measure-packages"` \| `"check-issues"` \| `"save"`

##### ScanProgress.phase\_count

> **phase\_count**: `number`

##### ScanProgress.phase\_index

> **phase\_index**: `number`

###### Description

1-based position of `phase` among the phases.

##### ScanProgress.phase\_label

> **phase\_label**: `string`

###### Description

Human-readable phase name, e.g. "Checking package issues".

##### ScanProgress.total

> **total**: `number`

###### Description

Units in this phase; 0 when not counted.

#### ScanResult

> **ScanResult**: `object`

##### ScanResult.failed

> **failed**: `object`[]

###### Description

Commits whose analysis failed.

##### ScanResult.scanned

> **scanned**: `string`[]

###### Description

Commit hashes newly analyzed and stored.

##### ScanResult.skipped

> **skipped**: `string`[]

###### Description

Commit hashes already present (no re-analysis).

#### signup

> **signup**: `object`

##### signup.context?

> `optional` **context?**: `object`

##### signup.context.method?

> `optional` **method?**: `"email"`

##### signup.event?

> `optional` **event?**: `"signup"`

#### signup\_view

> **signup\_view**: `object`

##### signup\_view.event?

> `optional` **event?**: `"signup_view"`

#### spec-inventory

> **spec-inventory**: `object`

##### Description

OpenAPI inventory for one spec package — business objects (schemas/) and/or REST resources (routes/), linked by normalized name stems. Operations include links to HTTP handlers and SDK requests from packages that depend on this spec. Also attached to http package detail for the HTTP Spec pane.

##### spec-inventory.entities

> **entities**: `object`[]

###### Description

Flat alphabetical list of object / both / routes entities.

##### spec-inventory.package\_directory?

> `optional` **package\_directory?**: `string`

###### Description

Repo-relative directory of the spec package this inventory was built from (used for route YAML source links when shown from an http pane).

#### SpecInventory

> **SpecInventory**: `object`

##### SpecInventory.entities

> **entities**: `object`[]

###### Description

Flat alphabetical list of object / both / routes entities.

##### SpecInventory.package\_directory?

> `optional` **package\_directory?**: `string`

###### Description

Repo-relative directory of the spec package this inventory was built from (used for route YAML source links when shown from an http pane).

#### test-case

> **test-case**: `object`

##### Description

One `describe`/`it`/`test` case extracted from a test file. `full_name` uses the `" > "` separator from `@saflib/parser` (e.g. `"outer > inner > does the thing"`). Optional `subject*` fields soft-link to an exported symbol by convention (suite title matching an adjacent or same-package export).

##### test-case.file\_path

> **file\_path**: `string`

###### Description

Path relative to the repo root.

###### Example

```ts
saflib / git / index.test.ts;
```

##### test-case.full\_name

> **full\_name**: `string`

###### Description

Nested describe/it titles joined with `" > "`.

###### Example

```ts
log > returns commits newest-first (git log order)
```

##### test-case.package\_name

> **package\_name**: `string`

###### Description

npm package that owns this file.

###### Example

```ts
@saflib/git
```

##### test-case.subject\_confidence?

> `optional` **subject\_confidence?**: `"adjacent"` \| `"package"`

###### Description

How the link was made (`adjacent` file vs elsewhere in package).

##### test-case.subject\_docstring?

> `optional` **subject\_docstring?**: `string` \| `null`

###### Description

First JSDoc prose line of the linked export, when present.

##### test-case.subject\_file\_path?

> `optional` **subject\_file\_path?**: `string`

###### Description

Repo-relative path of the file that declares the linked export.

###### Example

```ts
saflib / git / log.ts;
```

##### test-case.subject\_name?

> `optional` **subject\_name?**: `string`

###### Description

Linked export name when a suite title matches by convention.

###### Example

```ts
log;
```

##### test-case.subject\_signature?

> `optional` **subject\_signature?**: `string` \| `null`

###### Description

Signature of the linked export at this commit (null if unknown).

###### Example

```ts
(repo_root: string, options?: LogOptions)
```

#### TestCase

> **TestCase**: `object`

##### TestCase.file\_path

> **file\_path**: `string`

###### Description

Path relative to the repo root.

###### Example

```ts
saflib / git / index.test.ts;
```

##### TestCase.full\_name

> **full\_name**: `string`

###### Description

Nested describe/it titles joined with `" > "`.

###### Example

```ts
log > returns commits newest-first (git log order)
```

##### TestCase.package\_name

> **package\_name**: `string`

###### Description

npm package that owns this file.

###### Example

```ts
@saflib/git
```

##### TestCase.subject\_confidence?

> `optional` **subject\_confidence?**: `"adjacent"` \| `"package"`

###### Description

How the link was made (`adjacent` file vs elsewhere in package).

##### TestCase.subject\_docstring?

> `optional` **subject\_docstring?**: `string` \| `null`

###### Description

First JSDoc prose line of the linked export, when present.

##### TestCase.subject\_file\_path?

> `optional` **subject\_file\_path?**: `string`

###### Description

Repo-relative path of the file that declares the linked export.

###### Example

```ts
saflib / git / log.ts;
```

##### TestCase.subject\_name?

> `optional` **subject\_name?**: `string`

###### Description

Linked export name when a suite title matches by convention.

###### Example

```ts
log;
```

##### TestCase.subject\_signature?

> `optional` **subject\_signature?**: `string` \| `null`

###### Description

Signature of the linked export at this commit (null if unknown).

###### Example

```ts
(repo_root: string, options?: LogOptions)
```

#### verify\_email

> **verify\_email**: `object`

##### verify\_email.event?

> `optional` **event?**: `"verify_email"`
