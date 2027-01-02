# Code review: one engine for facts about a codebase (plan)

Status: **agreed** (2027-01-01). Phases 1 to 3 are done. Decisions are at the end.

## Goal

Managing a codebase with agents takes facts about it that a person can review:
what its packages offer, what uses what, what a branch changed, which rules it
breaks. Today those facts are gathered in three places, in different ways:
Checkout's code, Review's engine, and the command line tools. This plan:

1. Has **one engine** gather them, for every page and tool. Checkout goes
   package first and Review feature first; both are useful, and each should
   be able to borrow from the other.
2. Keeps **facts apart from opinions** about them.
3. Keeps **what's SAF's apart from what isn't**, so another codebase, with
   other languages and norms, could reuse some and add its own.

The third is a direction, not a product. It decides where code goes now; it
doesn't justify building for codebases we don't have.

## Today

| | Checkout, History | Review | Command line |
|---|---|---|---|
| Code | `dev-site-http/lib/checkout` | `@saflib/review` | `@saflib/imports`, `@saflib/monorepo` |
| Reads | a commit, scanned first | any two commits | the files on disk |
| Finds users with | `assembleUsedBy` | `buildUsageIndex` | `assembleUsedBy` |
| Reads OpenAPI with | `spec-inventory-build.ts` | `spec-items.ts` | a pattern for `$ref` |
| Compares with | `diff-commits.ts` | `diffPackage` | nothing |

What stands in the way:

- `FileSpecialty` is a closed list: a file is `source`, `test` or
  `sql-table`. A new kind of fact means changing the type everyone shares,
  and a file can't be two kinds.
- `buildFileSpecialty` gets a file's text and not its path. It recognizes Vue
  by content and parses everything else as TypeScript, YAML included.
- One `ANALYZER_VERSION` covers everything, so changing one kind of fact
  re-parses all of them.
- Review's engine knows SAF's conventions by name: `base/`, `*Page.vue`,
  `handlers/`, `docs/ref/`, package kinds.
- `@saflib/monorepo` and `@saflib/imports` import each other, the first
  without declaring it.

## The pieces

```
   facts packages                                        rules
   npm  typescript  vue  drizzle  openapi  saf           layers, barrels, docs...
        \       \      |      /       /                      |
         supply facts, in the vocabulary             read facts, in the vocabulary
                        \                                  /
                         +----------- engine ------------+
                                        |
                             dev site, command line
```

### The vocabulary

What lets any supplier of facts work with any reader of them. It's part of the
engine, and has two levels:

- **Shapes**, which the engine's own code works on:
  - **Package**: a named directory with a kind.
  - **Item**: something in a package at a commit. It has a stable id, a kind, a
    name, a title, a body to compare, docs and a location. Review's `Candidate`
    is nearly this.
  - **Link**: one item, file or package to another, with a kind.
  - **Change**: two versions of an item compared, with the commits that did it.
  - **Finding**: what a rule has to say about an item or package.
- **Kinds**, each defined once with the details it carries: a route has a
  method and a path, a column has a type, an import has the names it takes.

Both sides import the kind, and never each other:

```ts
// in the engine's vocabulary
export const route = itemKind<{ method: string; path: string }>("route");

// in the OpenAPI facts
provides: [route, schema]

// in a rule, or in facts worked out from other facts
needs: [route]
facts.items(route); // typed, whoever supplied them
```

It's like a service provider system: a kind is the interface, and a facts
package is a provider of it. One difference is that providers add up rather
than replace each other. TypeScript and Vue both supply exports, and a reader
gets all of them.

- **Common kinds live in the engine**: export, import, test, route, schema,
  table, column, migration, dependency, doc. Kinds only SAF has are defined in
  its own package, the same way. So can anyone's be.
- **The engine's code never asks which kind it has.** It stores, compares, links
  and selects them all alike, so a new kind doesn't change it.
- **A need nobody provides is an error at startup**, naming the rule and the
  kind. Otherwise a rule would find nothing, which looks like passing.
- **Order follows from needs.** Needs that go in a circle are an error too.

Kinds should mean the same in any language, and that's the hard part: details
that only make sense for TypeScript belong in the item's title or body.

**Go is the second language to picture**, as SAF is likely to get it as another
backend, for larger services in less memory. Ask of each kind what it would be
in Go: an export is a capitalized name, an import is of a whole package rather
than names from a file, a package is a directory rather than a `package.json`,
and routes from OpenAPI are the same. That's a check on the vocabulary, not
something to build for until Go is added.

### The engine

Caches facts, builds a package at a commit, compares two, ties changes to
commits, follows links, and selects: by package, by commits, by kind. Package
first and feature first are two selections from the same changes, as
`bundle-items.ts` already shows.

It reads git trees only. Work that isn't committed is written to a tree first,
which `@saflib/git` already does for workflow previews, so the command line and
the dev site read code the same way.

### Facts

A **facts package** supplies one family of facts, through an extractor that can
do any of these:

- **Find packages**, from a commit's file list.
- **Read a file**, by path and text. The result is cached by blob, extractor
  and that extractor's version. If it depends on the path, so does the key.
- **Derive** items and links from facts others supplied.

Facts packages are **peers**. Stacking them, SAF on frameworks on languages,
would mean another codebase replaces everything above the first one that
doesn't suit it. As peers, OpenAPI routes are as good for a Python service.

Independent in code isn't independent in meaning: "this handler serves this
route" needs routes. It depends on there being routes, not on who found them.

### Rules

Facts say what is; rules say what should be. A rule reads facts from the
engine and reports findings. It never reads files, and no facts package reports
any. So a codebase can take a fact without the opinion, or hold the opposite.

| Fact | Opinion |
|---|---|
| This file only re-exports | No barrels |
| This package depends on that one | `db` may not depend on `http` |
| Nothing outside the package imports this export | Stop exporting it |
| This export has no doc comment | Public exports need one |
| This file has 900 lines | That's too many |

- **Most rules are general and take settings**: the table of layers, the line
  limit. SAF's opinions are mostly a list of rules and settings. Today
  `imports/src/boundaries/layers.ts` has the check and SAF's table in one.
- **A finding says why, and what to do instead**, since an agent acts on it.
- **Showing a fact isn't a judgment.** Checkout can label a file as a barrel
  with no rule about barrels turned on.

**No circles between folders** is a new general rule, on for every package with
nothing to set up: sibling folders in a package may import each other, but not
in a circle. It keeps a big package easy to split later, which is what makes it
fine not to enforce more. Only runtime imports count, and `internal/` is left
out: it marks what other packages can't import, not a topic of its own. On
2027-01-01 that would flag 4 of 153 packages (`jobs-http`, `ops-http`,
`ory-kratos-spa`, `vue`), and 10 if `internal/` counted.

The line isn't always clean: calling a package `db` is already some
interpretation. It's a fact while it only describes, and a rule once it says
something should change.

### Choosing them

Two lists in code, kept with SAF's own: the facts packages, and the rules with
their settings. Every page and tool uses the same two, so they agree. No
discovery, configuration format or plugin loading.

## Libraries

Boundaries are enforced between packages. Inside one, folders are enough, with
only circles between them refused, until it gets too big, and then it's split:
refactoring is cheap.

Facts get a package per source, though some are small. A codebase then says
which it uses by depending on them, and doesn't install what the others need.

All in `code-review/`:

| Package | Has | May import |
|---|---|---|
| `code-review-engine` | The vocabulary and the engine. Grown from `review`. | `git` |
| `code-review-rules` | The general rules, each taking its settings | engine |
| `code-review-npm-facts` | Packages, dependencies, entry points, commands | engine |
| `code-review-typescript-facts` | Exports, imports, tests, barrels | engine, `parser` |
| `code-review-vue-facts` | Components, props, emits; the exports and imports in a component's script | engine, `parser` |
| `code-review-drizzle-facts` | Tables, columns, migrations | engine, `parser` |
| `code-review-openapi-facts` | Routes, schemas | engine |
| `code-review-saf` | How SAF uses the rest: package kinds, handler and request links, pages, written docs, use by the template; its layer table and layout rules; the two lists | all of them |

`parser` stays, as a plain library for reading TypeScript. Vue and Drizzle code
both need it, and can't get it from the TypeScript facts, which are a peer.

Rules share one package, as they need nothing but the vocabulary, and a codebase
already picks them one at a time in its list.

**Moving out.** All of this but `code-review-saf` may get a repository of its
own one day, with `git` and `parser`. Nothing to do for it now but keep them
free of SAF.

What happens to the existing ones:

| Package | Keeps | Gives up |
|---|---|---|
| `git` | Everything: commits, trees, refs, uncommitted work | |
| `review` | | Becomes `code-review-engine`; its SAF conventions go to `code-review-saf` |
| `parser` | Reading TypeScript: exports, imports, tests, doc comments | Vue and Drizzle, to their facts packages |
| `imports` | Generating tsconfig references; measuring what an import costs to load (snapshots, SPA bundles, the test reporter) | Facts, issues, boundaries, used-by and import resolution |
| `monorepo` | Workspaces, generating `exports`, lockfiles, updates, presets | Package kinds and layout checks. Takes in finding the workspace's root and packages from `imports`, which ends the cycle |
| `dev-tools` | `saf-verify`, `saf-typecheck`, `saf-analyze-package`, now on the engine | |
| `dev-site-db` | Review notes, answers, comments, approvals; the fact cache; landed reviews | Scanned commits, metrics, issue counts |
| `dev-site-spec`, `-sdk` | The API and its client, matching the above | Commit and scan routes |
| `dev-site-http` | Handlers; narratives and bundles; the ops proxy; what each job needs next | Analysis: `lib/checkout` |
| `dev-site-vue` | The pages | The three history pages |
| `dev-site-runner`, `-cli`, `-docker` | Everything | |

Command names and what they print stay the same, `saf-imports boundaries`
included: products and CI call them.

## Showing items

Every item can be shown from the engine's fields alone: title, docs, body or
diff, location, users, findings. Kinds worth more get a component of their own
(a route, a table), and a kind the dev site doesn't know still shows. Review's
item row is close to this. Checkout's panes are each written for one kind of
SAF package and would be rebuilt on it, one at a time.

## History: a list of landed reviews

The timeline, commit detail and compare pages aren't used and go. Instead,
history lists landed reviews, each opening on the Review page.

**From git:** each landing is a merge commit on the main branch. The side it
merged has a commit for each bundle, with the bundle's title and review text as
its message. The review is that side against where it forked.

**Saved when it lands:** the narrative, answers, comments and approval, as they
were, under the merge commit. They're kept by branch name today, so reusing a
name would mix two up. Listing a repository's landings saves any that weren't:
the command that lands a branch asks for the list once it has merged, and the
History page does for one merged by hand. Which notes are about a landing comes
from the commits they name, all of which it brought in, so landings from before
this get their notes back too, where the site still has them.

Older landings have no saved answers or comments, and show what git has. Where
the squash had to combine bundles, they share a commit with a heading each.

## Phases

Each lands on its own and leaves every page and command working.

1. **Done: delete** the three history pages and what only they use, and code with no
   callers.
2. **Done: tidy `dev-site-http`**: each operation in its handler, shared code in
   `lib/`, and what phases 6 and 7 replace together in `lib/checkout/`. Signing
   in to the dev site comes next.
3. **Done: landed reviews**, saved as they land and listed on the History page.
4. **Make the packages.** First add the folder rule to `saf-imports boundaries`,
   and fix what it flags, so it guards what follows. Then `review` becomes
   `code-review-engine` with its vocabulary, and the facts packages come out of
   `parser`, `imports` and `review` one at a time. Review's output stays the
   same.
5. **Move SAF out of the engine** into `code-review-saf`, a convention at a
   time, and split rules from the facts they judge.
6. **Move Checkout over**: package detail, then comparison, then issues. What
   it has that Review lacks comes along: query users, handler and request
   links, issue counts. Plan previews use the same comparison.
7. **Delete scanning**: the queue, the worker, and the stored commits, metrics
   and issue counts.
8. **Move the command line over**: `saf-analyze-package`, then
   `saf-imports boundaries`. Then finish `imports` and `monorepo`.

## Risks

- **Submodules.** A product's checks cover packages in its saflib submodule,
  which aren't in the product's git tree; only the commit it points at is. The
  engine has to read the submodule's own tree too, or boundary checks would
  miss imports of saflib. Solve this before phase 8.
- **Answers that change.** Where two versions of something merge, run both over
  real commits first and explain each difference. The two ways of finding an
  export's users are the likeliest to disagree: one lists direct importers, the
  other also follows them to pages and commands.
- **Speed.** Checkout must be no slower on a commit it has seen than it is
  after a scan, and bearable on one it hasn't. `npm run verify` must not get
  slower.
- **Drifting back to SAF only.** Boundary rules stop the engine importing any
  facts package or rule, rules importing facts packages, facts packages importing each other, and any of them importing
  `code-review-saf`. And a small ordinary npm
  workspace, as a test fixture, must get a useful review from the
  npm and TypeScript facts alone.

## Not now

- Go facts, until there's Go code to read.
- Loading facts packages or rules from outside the repository, or choosing them in
  a configuration file.
- Folder rules a package sets for itself ("`a` may not import `b`"). When one
  is needed, that's a sign to split the package.

## Decisions

All 2027-01-01.

- Checkout and Review share one engine, grown from `@saflib/review`, rather than history moving to a package as it is.
- The history pages go; history is a list of landed reviews, which keep their
  answers and comments. It's fine for past ones not to have them.
- SAF's facts are kept apart from general ones, and facts packages aren't
  stacked.
- Names say what it's for, review, and what each supplies:
  `code-review-engine`, `code-review-drizzle-facts`. One facts package per
  source, even small ones, so a codebase is explicit about which it uses.
- Suppliers and readers of facts share kinds defined in a
  vocabulary, and a need nobody provides is an error.
- Boundaries are enforced between packages. Split a package when it gets too
  big.
- Folders in a package may not import each other in a circle. `internal/`
  doesn't count, for now.
- Rules get a package of their own, as they sit above the facts.
- Go is the second language to keep in mind, without building for it yet.
- The command line tools move over too: this reorganizes the whole system, not
  only the pages.
- Facts packages hold no opinions; rules do.
