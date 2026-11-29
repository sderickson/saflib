# saf-analyze-package

```
Usage: saf-analyze-package [options]

Run package layout, LoC, exports, and dead-code checks on the working tree; with
--since <ref>, check what the branch changed since it forked from <ref>

Options:
  -p, --package <name>  Workspace package name (repeat for multiple) (default:
                        [])
  --match <substring>   Analyze every workspace package whose name includes this
                        substring
  --root <dir>          Monorepo root (default: auto-detect)
  --product-root <dir>  Limit source walk to this repo-relative prefix (e.g.
                        saflib/base)
  --since <ref>         Check the branch since its fork from <ref> (e.g. main):
                        docs behind the code, layer violations, internal-only
                        exports, code the template never uses
  --head <ref>          With --since: the branch to check (default: HEAD)
  --strict              With --since: exit 1 on doc gaps or layer violations
  --no-exports-check    Skip package.json exports heuristic diffs
  -h, --help            display help for command
```
