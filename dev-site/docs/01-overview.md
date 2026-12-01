# Overview

The dev-site suite provides a full-stack framework and streamlined UI to help people manage development of SAF products. It highlights key changes across commits, surfaces problem areas in the codebase, and will eventually integrate with workflows to make following conventions that much easier.

When you run the development stack (`npm run dev` in your product's `dev` folder), the dev-site will also run so that it can be used to help make sense of and review major changes being made.

To review saflib's own branches, run `npm run dev-site` from saflib (`npm run dev-site:down` to stop it): it builds the dev-site image if it changed and serves this checkout at http://localhost:3098 (`dev-site-docker/docker-compose.saflib.yaml`; it works when saflib is a submodule too).

Commit analysis parses each source blob with [@saflib/imports](../../imports/docs/01-overview.md) `buildFileSpecialty()` (backed by [@saflib/parser](../../parser/docs/01-overview.md)) and stores the results in `blob_facts` for export/spec/DB inventories.

## Branch review

The Review page shows what a branch changed since it forked from main, per
feature and per package, down to each symbol's code, docs and tests (the
engine is [@saflib/review](../../review/docs/01-overview.md); the same checks
run on the command line with `saf-analyze-package --since main`).

A branch's narrative (what it's for, then features, fixes and refactorings,
each claiming commits) is markdown kept by the dev site:

```bash
npm exec -- saf-dev-site review narrative put narrative.md   # save; lists commits no bundle claims
npm exec -- saf-dev-site review narrative get                # print it
npm exec -- saf-dev-site review export | pbcopy              # the review as a PR comment
```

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
