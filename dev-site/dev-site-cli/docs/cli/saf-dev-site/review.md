# saf-dev-site review

```
Usage: saf-dev-site review [options] [command]

Work with the dev site's branch review.

Options:
  -h, --help           display help for command

Commands:
  narrative            The branch's review narrative: a PR-style overview, then
                       features, fixes and refactorings that claim commits
                       (markdown; see the dev-site docs).
  export [options]     Print the review as markdown for a PR comment: the
                       overview, then each feature with its commits (pipe to
                       pbcopy to copy it).
  questions [options]  Print the narrative's questions and the reviewer's
                       answers, answered ones first. Act on each answered one,
                       then make the chosen option current (or add a Current:
                       line) and put the narrative again.
  comments [options]   Print the reviewer's comments on the narrative's bundles,
                       oldest first. Act on each, then delete it in the Review
                       page (or with DELETE /api/review/comments/<id>) once it's
                       handled.
  squash [options]     Rebuild the branch as one commit per narrative bundle, on
                       a new branch (the branch itself is untouched). Bundles
                       that can't be separated (each needs the other's changes,
                       in either order) become one commit. The result's tree
                       must equal the branch's. Squash a submodule first and
                       pass its --write-map here with --submodule.
  publish [options]    Squash the branch by bundle (as `review squash`), push
                       <branch>-squashed, open its PR if there's none, and keep
                       the review in one comment on it. Rerun after changing the
                       branch or the narrative: an unchanged squash pushes
                       nothing, a changed one force-pushes over this clone's
                       last push (refused if someone else pushed). With
                       --submodule, that repo goes first and the PR links its
                       PR.
  land [options]       Merge the branch's PRs, on this machine with your git and
                       gh: publish (so each PR is the current squash), run the
                       local checks for the repos with changes, wait for CI on
                       every PR, wait for your approval on the Review page of
                       the head that was published (with a notification and a
                       sound), then merge with merge commits, submodules first,
                       repointing this repository at each submodule's merge and
                       waiting for its CI again (unless the merge has exactly
                       the files CI checked). Nothing merges unless every check
                       passed or you chose to skip a failure (in a terminal, a
                       CI failure asks: retry, skip or quit); each merge is
                       pinned to the commit checked. Then both checkouts go back
                       to the base branch.
  help [command]       display help for command
```
