[**@saflib/docker**](../index.md)

---

# run-build

## Interfaces

| Interface                                                            | Description |
| -------------------------------------------------------------------- | ----------- |
| [RunImageBuildOptions](interfaces/RunImageBuildOptions.md)           | -           |
| [RunManifestPublishOptions](interfaces/RunManifestPublishOptions.md) | -           |

## Variables

| Variable                                                  | Description                                                          |
| --------------------------------------------------------- | -------------------------------------------------------------------- |
| [DEFAULT\_KEEP\_IMAGES](variables/DEFAULT_KEEP_IMAGES.md) | Input-tagged versions kept per image and architecture after a build. |

## Functions

| Function                                              | Description                                                                                                                                                                                                                                       |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [parsePlatformList](functions/parsePlatformList.md)   | `amd64,arm64` → `["amd64", "arm64"]`; nothing → `["native"]`.                                                                                                                                                                                     |
| [runImageBuild](functions/runImageBuild.md)           | What `saf-docker build` does, as a function other CLIs (e.g. `saf-deploy`) can call: generate Dockerfiles, select builds, build/skip/pull/push them with live progress, and print a summary. Resolves `false` if any build failed or was blocked. |
| [runManifestPublish](functions/runManifestPublish.md) | Publishes multi-arch moving tags (`latest`, `build.json` tags) for the selected builds, from each platform's already-pushed input-tagged image. Resolves false (after printing why) if any platform's image is missing.                           |
