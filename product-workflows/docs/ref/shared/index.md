[**@saflib/product-workflows**](../index.md)

---

# shared

## Interfaces

| Interface                                                              | Description |
| ---------------------------------------------------------------------- | ----------- |
| [InitProductWorkflowContext](interfaces/InitProductWorkflowContext.md) | -           |

## Variables

| Variable                                            | Description                                                            |
| --------------------------------------------------- | ---------------------------------------------------------------------- |
| [productScriptsDir](variables/productScriptsDir.md) | Directory of the post-copy scripts (fix-product-relative-paths.ts, …). |

## Functions

| Function                                                                | Description                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [findOutermostWorkspaceRoot](functions/findOutermostWorkspaceRoot.md)   | Walk up from `start` and return the outermost directory whose package.json declares `workspaces`. Nested installs (e.g. saflib inside a host monorepo) must run `npm install` at that root so new product packages get linked.                                                                                                                                                                                                  |
| [isSkippedStubRefLine](functions/isSkippedStubRefLine.md)               | Live-host lines that still point at expansion stubs skipped by skipSourceGlobs (paths matching **stub-name**). Dropping them keeps package.json / tsconfig / schema barrels valid after stub packages/files themselves are omitted.                                                                                                                                                                                             |
| [makeProductInitLineReplace](functions/makeProductInitLineReplace.md)   | -                                                                                                                                                                                                                                                                                                                                                                                                                               |
| [skipGoldenStubPath](functions/skipGoldenStubPath.md)                   | Skip golden expansion stubs (`__subdomain-name__/…`, `__TargetName__.vue`, …) when copying a product: any path segment starting with a placeholder other than the product name. Product-named files (`caddy/__product-name__.Caddyfile`) are copied and renamed. Also skips the golden product's own docs.                                                                                                                      |
| [toProductMonorepoDevCompose](functions/toProductMonorepoDevCompose.md) | Adapt the golden dev compose files from the saflib-root layout to the product-beside-saflib one. The `../..:/app` mounts stay (that's the product monorepo root, with saflib under it), but saflib's own tooling and its standalone node_modules now live under /app/saflib. Also point the site Dockerfile at `saflib/dev-site/...` and drop a hardcoded DEV_SITE_STATIC_DIR so the image ENV from `saf-docker generate` wins. |
