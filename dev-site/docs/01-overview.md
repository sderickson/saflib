# Overview

The dev-site suite provides a full-stack framework and streamlined UI to help people manage development of SAF products. It highlights key changes across commits, surfaces problem areas in the codebase, and will eventually integrate with workflows to make following conventions that much easier.

When you run the development stack (`npm run dev` in your product's `dev` folder), the dev-site will also run so that it can be used to help make sense of and review major changes being made.

To review saflib's own branches, run `npm run dev-site` from saflib (`npm run dev-site:down` to stop it): it builds the dev-site image if it changed and serves this checkout at http://localhost:3098 (`dev-site-docker/docker-compose.saflib.yaml`; it works when saflib is a submodule too).

Commit analysis parses each source blob with [@saflib/imports](../../imports/docs/01-overview.md) `buildFileSpecialty()` (backed by [@saflib/parser](../../parser/docs/01-overview.md)) and stores the results in `blob_facts` for export/spec/DB inventories.

To work on the dev site itself, run `npm run dev-site:try`, which serves this
checkout's code at http://localhost:3197, beside the one you use. Pages update
as you edit them, and the API restarts. Its reviews and scans are its own, and
thrown away when you stop it (Ctrl-C); Build is the exception, as it runs this
checkout's real workflows. Landing and deploying are pretend: they go through
the same screens and waits, but push, merge and deploy nothing and ask for no
keys. It starts with a made-up product, `shop`, with a branch to approve, land
and deploy, made-up products on its Ops page, and this branch's review notes,
when the real site has them.
`-- --fail` has landings and deploys fail near the end, and `-- --port` picks
another port.

## Who can reach it

The dev site runs agents, builds and git in your checkout, so it answers in
full only on this machine: Docker publishes its main port on `127.0.0.1`
(`http://localhost:3098` for saflib's, 3099 for a product's standalone one).
To show it to someone on your network, it has a second, read-only port
(4098, 4099) on every interface. It refuses everything until you switch on
**Sharing** in Settings (the cog), and then answers only reads: they get the
pages, with a "Read-only" chip, and every change is refused. The switch
isn't saved, so each start is unshared.

The port, not the caller's address, decides: behind Docker Desktop every
request reaches the container from the same gateway address.

## Branch review

The Review page shows what a branch changed since it forked from main, per
feature and per package, down to each symbol's code, docs and tests (the
engine is [@saflib/review](../../review/docs/01-overview.md); the same checks
run on the command line with `saf-analyze-package --since main`).

Each feature, fix or refactoring shows what it is on the left (its summary,
questions, your comments and its commits, staying in view) and every file
its commits touched on the right. Each API route it touched comes first,
as one card: its method and path, its spec's summary and description (the
route's documentation), and its files from each package (spec, handler,
the handler's tests, SDK request, matched by path the way the checkout's
route view matches them), with one check for them all. The rest are by
package (paths relative to the package's directory). Generated reference
docs (`docs/ref`) aren't listed: what they say is in the entries
themselves. Written docs are. Each file says what changed in it (`exports +1 ~2`,
`tests +3`) and lists the symbols and routes inside (a test file, its whole
spec as a tree of titles, each test marked added, removed or unchanged); open it for its
diff, full screen with line numbers and long lines wrapped: only what the
bundle's own commits did, in separate parts where another bundle changed
the file in between. Open a symbol
for everything about it, full screen: its doc and contract, its tests and
docs, where it's used, the commits that changed it, and its file's diff
over the whole branch
scrolled to it. Check off each
file as you review it, or a whole package at once from its header (which
stays in view while its files scroll by); the mark (kept in your browser)
lapses when the file changes again. Files are by path, so a test sits
beside its source, with generated output last.

Comments on a feature are kept by the dev site, apart from the narrative
(so rewriting it keeps them); the author reads them with
`saf-dev-site review comments`.

A product's dev site reviews its submodules too: when saflib's branch has
a narrative, it shows below the product's, each with its own overview,
features and "Copy for PR". The review API takes `repo=saflib` (in the
query, or the body for writes) to address it, and the CLI's `--repo saflib`
does the same.

A branch's narrative (what it's for, then features, fixes and refactorings,
each claiming commits) is markdown kept by the dev site:

```bash
npm exec -- saf-dev-site review narrative put narrative.md   # save; lists commits no bundle claims
npm exec -- saf-dev-site review narrative get                # print it
npm exec -- saf-dev-site review export | pbcopy              # the review as a PR comment
```

A bundle claims commits in its `Commits:` line, or a commit claims its
bundle itself with a trailer naming the bundle's slug (`{#slug}`), so commits
made after the narrative was put land in the right bundle without editing it:

```text
Fix the route card when two routes share files

Bundle: review-page
```

A commit the narrative lists stays where it's listed. A trailer naming a
bundle the narrative doesn't have shows as a bundle waiting for a summary,
and `narrative put` lists those slugs.

The keyboard walks the review: `j`/`k` move between the cards (each
route, each package's files) with anything unreviewed, `n`/`p` between
every card, and `J`/`K` between features; `r` marks a card
reviewed and jumps to the next one with anything unreviewed; `u` undoes;
`o` opens the card's first unreviewed file, where `]`/`[` move between its
files and `r` marks each. `?` lists the keys.

Each bundle shows whether `saf-verify` passed on its last commit, when it
was run there on a clean tree (it records results as git notes,
`refs/notes/saf-verify`); hover for what failed.

### Questions for the reviewer

A bundle can end with questions for the reviewer, answered inline on the
Review page. Write the summary as things are now, and make each question
say which state is current, so a review signed off as it stands needs no
edits:

```md
### Question: Should the seal route always be mounted? {#seal-mount}

It used to exist only when sealing was set up.

- [x] Always mount it; 404 when sealing isn't set up {#always}
- [ ] Mount it only when sealing is set up
```

Exactly one option is checked: the current state. A question without
options is free-form; once settled, a `Current: <how it was settled>` line
says so. Answers are kept apart from the narrative, so putting it again
keeps them. Each question shows where it stands: unanswered; waiting on
the author (answered with a different option, or in text); changed since
answered (the author edited it, so look again); or settled (the reviewer
chose the current option, or saw the free-form one settled).

The author's loop: `saf-dev-site review questions` (`--open` to skip
settled ones) prints each question with the reviewer's answer. For each
one waiting, make the change, check the chosen option (or add a `Current:`
line), update the summary to match, and put the narrative again.

`review export` prints the overview and each bundle with its decisions (each
question's current option or settled text) and its commits (in
collapsible lists), ready to paste into a pull request; the Review page's
"Copy for PR" button copies the same thing (both come from
`GET /api/review/export`). Add `--url` when the dev site isn't on its default
port.

### Squashing a branch by bundle

`review squash` rebuilds the branch as one commit per bundle on a new branch
(`<branch>-squashed` unless `--branch`), leaving the branch itself alone:

```bash
npm exec -- saf-dev-site review squash --narrative-out squashed.md --write-map map.json
npm exec -- saf-dev-site review narrative put squashed.md --head node-26-squashed
```

Bundles start in the order of their first commit, and each one's commits
are cherry-picked in order and committed together. When a bundle needs a
change from a bundle that comes later (its pick conflicts), the other order
is tried; when both conflict, the two become one commit, and the message
says which files tied them. The result's tree must equal the branch's, or
nothing is written, so the squashed tip is the code CI already checked.
Each commit's message is its bundle's whole review text: the title, the
summary and its decisions (merged bundles get a section each), then the
original commits and their trailers. The same branch squashes to the same
hashes (authors and dates come from the original commits), so rerunning
with nothing changed changes nothing.

For a product with saflib as a submodule, squash saflib first, then pass
its map: `--submodule saflib=<the map saflib's squash wrote>`.
Each saflib pointer moves to the first squashed saflib commit containing
everything the old one had, never backwards. Push the squashed saflib
branch before the product's, so its pointers resolve.

### Publishing the squashed branch as a PR

`review publish` does the squash, then the GitHub side, with `gh`:

```bash
npm exec -- saf-dev-site review publish --url http://localhost:3199 \
  --submodule saflib=http://localhost:3098 --dry-run   # say what it would do
npm exec -- saf-dev-site review publish --url http://localhost:3199 \
  --submodule saflib=http://localhost:3098
```

For each repo, submodules first: squash into `<branch>-squashed`, put that
branch's narrative on its dev site, push it, open a PR to the narrative's
base if there's none (the overview as its description; the product's links
saflib's), and keep the review export in one comment on it, found again by
a hidden marker.

After review, make changes on the original branch as usual, update and put
its narrative, and publish again. Only what changed moves: an unchanged
squash isn't pushed and an unchanged review isn't re-posted. A changed one
is force-pushed with a lease on this clone's last push, so a push someone
else made to the squashed branch is refused rather than lost: fold their
change into the original branch instead.

Once a submodule's PR is merged (with a merge commit), publishing the
product again leaves the submodule alone and points the product's last
commit at the merge commit on the submodule's base.

### Past reviews

The History page lists each repository's landed branches (the merge commits on
its main branch). Each opens on the Review page as it was: its notes, your
answers, comments and approval, with nothing left to change. They're saved
under the merge commit when `review land` merges, or when History is next
opened for a branch merged another way, so a later branch can reuse the name.
One whose notes weren't on this dev site shows what its commits say. A branch
merged by squashing or rebasing on GitHub has no merge commit, so it isn't
listed.

### Landing

`review land` merges what `publish` opened, on your machine with your own
git and `gh` (the dev site never holds your credentials). A product's root
`package.json` gives it a script:

```json
"land": "saf-dev-site review land --submodule saflib --check 'npm run verify -- --full'"
```

It publishes first (so each PR is the branch's current squash), runs the
local checks (`saf-verify --full` checks the product and each submodule
with changes; a `<repo>: ` prefix on a check runs it only when that repo
has changes), waits for CI on every PR, and then waits for the reviewer's
approval (below) before merging any. Then it merges
saflib's PR with a merge commit, publishes the product again so it points
at that merge, waits for the product's CI, and merges it. Each merge is
pinned to the commit that was checked (`--match-head-commit`), and the
squashed branches are deleted. Finally each checkout is readied for the next branch: `main`
fast-forwarded and checked out, and the landed branch deleted (with its
local `-squashed` copy). Uncommitted changes come along, since right after
a land the landed branch's files match `main`'s; git refuses the switch if
it would overwrite anything, and the checkout then stays put. A branch with
commits made after the land is kept, to be moved onto `main`.

When a PR's CI fails (or no checks appear, or the wait runs out), land asks
in the terminal: retry re-runs the failed GitHub Actions jobs and waits
again, which is what a flaky job (a registry refusing a pull) needs; skip
goes on as if CI passed; quit stops with nothing merged. Run without a
terminal, it quits.

The Review page's "Approve to land" button records the head commit it
shows for each repository (the product's and each submodule's narrative
separately). Land merges only when each one's approval is the head it
published: when an approval is missing, or older than later commits, it
waits, ringing the terminal bell and (on macOS) posting a notification with
a sound, again every ten minutes, until the reviewer approves. So an agent
can run land, fix what fails and run it again, and the reviewer only needs
to look at what changed since they last approved. An approval of commits
made after land published stops it, since the PRs don't have them: land
again. `--no-approval` merges without waiting. The approval is a guard
against landing unreviewed work by mistake, not a security boundary:
anything that can run land on your machine can also change it.
