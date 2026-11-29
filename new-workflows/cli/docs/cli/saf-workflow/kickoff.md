# saf-workflow kickoff

```
Usage: saf-workflow kickoff [options] <id-or-path> [args...]

Kick off a workflow. Args are named: --key=value.

Arguments:
  id-or-path        Workflow id, or path to a workflow file
  args              Named args for the workflow (--key=value)

Options:
  -r, --run <mode>  Directly command an agent instead of printing prompts.
                    "cursor", "claude", or "mock".
  -s, --skip-todos  Skip TODO checks in update steps.
  -h, --help        display help for command
```
