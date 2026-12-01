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
  help [command]       display help for command
```
