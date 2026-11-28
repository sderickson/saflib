# saf-imports boundaries

```
Usage: saf-imports boundaries [options]

Check package boundaries: undeclared workspace imports, relative imports leaving
a package, runtime package cycles, and safImports.boundaries.rules

Options:
  --root <dir>       Monorepo root (default: auto-detect from cwd)
  --baseline <file>  Accepted-violations JSON (default:
                     safImports.boundaries.baseline)
  --update-baseline  Rewrite the baseline to the current violations
  --all              Print every violation, not just ones missing from the
                     baseline
  -h, --help         display help for command
```
