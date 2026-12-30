# Overview

`saf-dev-site` prepares and runs a product's dev stacks (its `dev/` folder;
see the [README](../README.md) for the scripts to copy) and works with the
dev site's branch review: the narrative, the reviewer's questions, and
`review squash`, which rebuilds a branch as one commit per bundle. How the
review works is in the [dev-site docs](../../docs/01-overview.md).

- Commands and options: [CLI reference](./cli/saf-dev-site.md)
- Library exports (layout, compose invocation, env files): [reference](./ref/index.md)

## One dev site for all your products

With your repositories side by side in one folder, saflib among them, run
this from that folder:

```bash
npx --prefix saflib saf-dev-site up     # http://localhost:3098
npx --prefix saflib saf-dev-site down
```

`up` reads `saf-products.json` there:

```json
{
  "products": [
    {
      "id": "shop",
      "name": "Shop",
      "repo": "shop",
      "api": "https://api.shop.example",
      "admin": "https://admin.shop.example",
      "op_ref": "op://Private/shop ops token/credential"
    }
  ]
}
```

`op_ref` is where 1Password keeps an ops token with `ops:exchange` (and
`ops:read`), made on the product's admin tokens page. `up` trades each for a
read-only one that lasts 8 hours and passes only those to the container, so
run it again to renew them. A product it can't sign in to is reported, and
doesn't stop the rest. Agents running in the dev site's container could read
these tokens, which is why they can't change anything.

The Ops page (`/ops`) has a row per product, worst first. Its cells open that
product's own admin pages for health, alerts, issues, dependencies, scans,
backups, logs and metrics, read through the dev site's server, which holds
the token and only passes on reads. Buttons that change something are left
out there; the product's admin is a link away.
