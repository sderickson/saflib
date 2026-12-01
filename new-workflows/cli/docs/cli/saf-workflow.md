# saf-workflow

```
Usage: saf-workflow [options] [command]

Kick off, advance and inspect SAF workflows.

Options:
  -h, --help                                display help for command

Commands:
  list [options]                            List the workflows the current package owns, or every workflow (with --all, or when it owns none).
  kickoff [options] <id-or-path> [args...]  Kick off a workflow. Args are named: --key=value.
  dry-run <id-or-path> [args...]            Run a workflow in dry mode: no file writes, no commands, no prompts.
  run-scripts <id-or-path> [args...]        Run a workflow in script mode: mechanical steps only, no prompts.
  next                                      Advance the current run (from .saf-workflow-run.json) by one or more steps.
  status                                    Show the status of the current run (from .saf-workflow-run.json).
  goto [path]                               Jump the current run to a step path (e.g. 2/4). Omit the path to list the step tree.
  preview <id-or-path> [args...]            Preview a workflow's copy/transform-file steps against the repo's current commit: lists which files would be added or modified, without running anything for real.
  validate <id-or-path> [args...]           Smoke-check a workflow's mechanical steps (copy/transform-file/cd) against HEAD. Fails on template/area/path errors; ignores prompt/command/update steps.
  prune [options]                           Delete old finished runs' logs and raw agent output. Runs, steps, and agent turns are kept.
  squash [options]                          Fold the current run's step commits (from .saf-workflow-run.json) into one commit. The run must be done, and HEAD must still be where it finished.
  help [command]                            display help for command
```

## Subcommands

- [list](./saf-workflow/list.md)
- [kickoff](./saf-workflow/kickoff.md)
- [dry-run](./saf-workflow/dry-run.md)
- [run-scripts](./saf-workflow/run-scripts.md)
- [next](./saf-workflow/next.md)
- [status](./saf-workflow/status.md)
- [goto](./saf-workflow/goto.md)
- [preview](./saf-workflow/preview.md)
- [validate](./saf-workflow/validate.md)
- [prune](./saf-workflow/prune.md)
- [squash](./saf-workflow/squash.md)
