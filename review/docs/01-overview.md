# @saflib/review

The branch review engine: what a branch changed since it forked from a base,
per package and down to the code. For each changed package it reports the
public interface (through `package.json` exports), data model, docs, tests,
dependencies and internals; matches each change to the commits that made it;
and checks the branch (reference docs behind the code, missing doc comments,
layer violations, exports only their own package uses, code the template
never reaches).

Two things use it:

- the dev site's Review page (`@saflib/dev-site-http` routes), which adds the
  branch narrative;
- `saf-analyze-package --since <ref>` (`@saflib/dev-tools`), for the command
  line and CI.

```ts
import { getBranchReview } from "@saflib/review/branch/build-review";
import { createDirectoryFactStore } from "@saflib/review/facts/directory-store";

const store = createDirectoryFactStore("node_modules/.cache/saf-review");
const { result, error } = await getBranchReview(
  store,
  { repo_root },
  "main",
  "HEAD",
);
```

Parsing files is the slow part, so their facts are cached per git blob in a
`BlobFactStore`: the dev site keeps them in its database, the CLI in a
directory.

See the [reference](./ref/index.md) for the API.
