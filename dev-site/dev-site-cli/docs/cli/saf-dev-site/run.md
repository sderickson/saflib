# saf-dev-site run

```
Usage: saf-dev-site run [options]

Do what `up` does, then stay in the foreground, showing what the site and the
agent job runner log: errors in red, and not every page load. Ctrl-C does what
`down` does; with an agent at work or a branch landing, it takes a second one.

Options:
  --products <file>  The products file (default: "saf-products.json")
  --no-build         Use the dev-site image as it is, without rebuilding it
  -h, --help         display help for command
```
