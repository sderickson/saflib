[**@saflib/docker**](../../index.md)

---

# Function: generateDockerfiles()

> **generateDockerfiles**(`ctx`, `verbose?`): [`Build`](../../builds/interfaces/Build.md)[]

Generates every build's `Dockerfile` from its `Dockerfile.template` (see
[listBuilds](../../builds/functions/listBuilds.md)) and stages its install manifests. Template markers:

- `#{ copy_packages }#`: copy the image's staged install manifests;
- `#{ copy_src }#`: copy the image's workspace package dirs;
- `#{ package_root }#`: `/app/<package dir>`;
- `#{ image <ref> }#`: another build's image (`<image>:latest`), by build
  ref or package name — how a template names an upstream build so
  `saf-docker build` builds it first;
- `#{ git_hashes }#`: deprecated, removed (see build metadata).

Every Dockerfile ends with the build metadata step (see
buildMetadataStep).

## Parameters

| Parameter  | Type              | Default value |
| ---------- | ----------------- | ------------- |
| `ctx`      | `MonorepoContext` | `undefined`   |
| `verbose?` | `boolean`         | `false`       |

## Returns

[`Build`](../../builds/interfaces/Build.md)[]
