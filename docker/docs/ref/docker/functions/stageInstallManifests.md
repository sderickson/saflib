[**@saflib/docker**](../../index.md)

---

# Function: stageInstallManifests()

> **stageInstallManifests**(`rootPackageJson`, `lockfile`, `options`): `object`

The root `package.json` and `package-lock.json` one image installs from,
derived from the monorepo's. Pure, so history-based tooling
(`saf-docker skip-rate`) can stage past commits exactly as builds do.

Both are narrowed to the image: workspaces listed explicitly, root
dependencies on other images' workspaces dropped, and the lockfile pruned
to what the image can reach (see pruneLockfile). An image's staged
install inputs therefore change only when its own dependencies do.

## Parameters

| Parameter         | Type                                                          |
| ----------------- | ------------------------------------------------------------- |
| `rootPackageJson` | `Record`\<`string`, `unknown`\>                               |
| `lockfile`        | `Lockfile`                                                    |
| `options`         | [`StageInstallOptions`](../interfaces/StageInstallOptions.md) |

## Returns

`object`

### lockfile

> **lockfile**: `Lockfile`

### packageJson

> **packageJson**: `Record`\<`string`, `unknown`\>
