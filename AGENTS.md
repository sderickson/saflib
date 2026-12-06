# Working in saflib

saflib is the SAF framework: libraries (`<feature>/<feature>-<layer>` packages
such as `ops/ops-http`), the product template (`base/`, copied into new
products), and the workflows that scaffold both. Each package's docs are in its
`docs/` folder (`docs/ref` is generated from doc comments; don't edit it by
hand). Principles are in [best-practices.md](./best-practices.md).

## Use workflows for standard changes

Framework work goes everywhere, but it's made of standard pieces: a package, an
export, a query, a route, a page, a library of pages. Each has a workflow that
writes it the way SAF expects; use it even in the middle of a bigger task:

```bash
npm exec saf-workflow list                                # add -- --details for arguments
npm exec saf-workflow -- kickoff <workflow> --arg=value   # from the package it changes
npm exec saf-workflow next                                # after each step
```

Each step's work is staged as a checkpoint, and the run makes one commit
when it finishes.

If a piece you need has no workflow, that's worth noting: it's a candidate for
one.

## Conventions worth knowing

- No barrels: packages export folders by glob (`"./lib/*": "./lib/*.ts"`;
  Vue components keep `.vue`), and code consumers shouldn't import lives
  under `internal/` (reached in the package as `#internal/*`).
- Library pages are translatable: an `i18n.ts`, a `strings.ts` aggregate the
  SPAs register, and `t()` for every string.
- Interface details go in doc comments (they become the reference); written
  docs give guidance and link to `docs/ref`.
- Don't name products that use saflib anywhere in saflib.

## Before calling work done

```bash
npm run typecheck                              # from the monorepo root
npm exec saf-imports tsconfig check            # project references match package.json deps
npm exec saf-imports boundaries
npm exec -- saf-analyze-package --since main   # from saflib
```

Fix what the last one reports: reference docs behind the code (run
`npm exec saf-docs generate` in the package), missing doc comments, layer
violations, and exports nothing else uses.

## Review

When a branch's work is done, write its review narrative: the dev site's
Review page stands in for a PR description. From saflib's root,
`npm run dev-site` serves this checkout at http://localhost:3098 (rebuilding
the image if it changed) and `npm run dev-site:down` stops it. Then:

```bash
npm exec -- saf-dev-site review narrative put narrative.md --url http://localhost:3098
```

Group the commits into a few bundles a reviewer can judge on their own
(`## Feature|Fix|Refactor|Chore: Title`, each with a `Commits:` line), fold
plan and follow-up commits into the bundle they belong to, and write for the
reviewer: why, how it was verified, where to start reading.

Describe things as they are now, and put anything the reviewer should weigh
in on as a question at the end of its bundle (`### Question: ...`, options
as `- [x]`/`- [ ]` with the current state checked, or free-form), not in
the prose or the chat. When the reviewer says they've answered:

```bash
npm exec -- saf-dev-site review questions --open --url http://localhost:3098
```

For each answered one, make the change, check the chosen option (or add a
`Current:` line for a free-form one), update the summary, and put the
narrative again. The reviewer may also comment on a bundle:
`saf-dev-site review comments` prints them; act on each and say what you
did. See [dev-site/docs/01-overview.md](./dev-site/docs/01-overview.md).
