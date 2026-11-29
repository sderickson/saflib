# saf-workflow validate

```
Usage: saf-workflow validate [options] <id-or-path> [args...]

Smoke-check a workflow's mechanical steps (copy/transform-file/cd) against HEAD.
Fails on template/area/path errors; ignores prompt/command/update steps.

Arguments:
  id-or-path  Workflow id, or path to a workflow file
  args        Named args for the workflow (--key=value)

Options:
  -h, --help  display help for command
```
