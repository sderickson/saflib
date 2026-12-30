# saf-dev-site up

```
Usage: saf-dev-site up [options]

Start one dev site for all your products, from the folder their repositories are
in: signs in to each product's ops API (saf-products.json) through 1Password,
starts the agent job runner, then serves http://localhost:3098. Run it again to
renew the sign-ins, which last 8 hours.

Options:
  --products <file>  The products file (default: "saf-products.json")
  --no-build         Use the dev-site image as it is, without rebuilding it
  -h, --help         display help for command
```
