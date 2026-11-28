# saf-dev-site

```
Usage: saf-dev-site [options] [command]

Static-analysis snapshots of a SAF product's git history — scan, show, diff, and
list package issues.

Options:
  -h, --help                            display help for command

Commands:
  scan [options]                        Ingest mainline commits newest-first
                                        from tip (plus feature-branch tips when
                                        --limit is unset).
  show [options] <hash>                 Print the full analysis snapshot for a
                                        commit hash.
  diff [options] <from_hash> <to_hash>  Diff two analyzed commits (before
                                        after).
  issues [options] [hash]               List Spec Issues for a package (dead
                                        code = exports with no non-test
                                        importers). Default: analyzed DB at
                                        HEAD. Pass --workdir to scan the live
                                        tree (no DB / commit).
  check [options]                       Check a branch against its fork point:
                                        docs that didn't keep up with public
                                        interface changes, and public code the
                                        template (base) never uses. --strict
                                        exits 1 on doc gaps.
  help [command]                        display help for command
```

## Subcommands

- [scan](./saf-dev-site/scan.md)
- [show](./saf-dev-site/show.md)
- [diff](./saf-dev-site/diff.md)
- [issues](./saf-dev-site/issues.md)
- [check](./saf-dev-site/check.md)
