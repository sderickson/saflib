# saf-verify

```
Usage: saf-verify [options]

Run what CI and land check, scoped to what changed since the branch forked from
the base branch

Options:
  --full            Run every test suite instead of the tests affected by the
                    change (what land runs)
  --base <branch>   The branch the work forked from (default: "main")
  --hook            Run as a Claude Code Stop hook: quiet unless something
                    fails, exit 2 on failure
  --no-submodules   Don't verify submodules that have changes
  --no-docs         Don't regenerate reference docs for changed packages (by
                    default they're regenerated, then committed after committed
                    code or staged beside uncommitted code)
  --flake-runs <n>  How many shuffled single-worker runs of the changed test
                    files (default: "3")
  -h, --help        display help for command
```
