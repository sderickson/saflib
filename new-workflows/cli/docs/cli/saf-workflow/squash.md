# saf-workflow squash

```
Usage: saf-workflow squash [options]

Fold the current run's step commits (from .saf-workflow-run.json) into one
commit. The run must be done, and HEAD must still be where it finished.

Options:
  -m, --message <subject>  Subject line for the commit (default: the workflow id
                           and its args)
  -h, --help               display help for command
```
