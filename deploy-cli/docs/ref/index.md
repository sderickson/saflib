**@saflib/deploy-cli**

---

# @saflib/deploy-cli

## Interfaces

| Interface                                  | Description                                                                                                                              |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| [DeployConfig](interfaces/DeployConfig.md) | A product's deploy settings: the deploy package directory (holding `env.remote` and `remote-assets/`) plus the values from `env.remote`. |

## Variables

| Variable                                              | Description                                              |
| ----------------------------------------------------- | -------------------------------------------------------- |
| [PROD\_COMPOSE\_FILE](variables/PROD_COMPOSE_FILE.md) | Production compose file, relative to the deploy package. |

## Functions

| Function                                                    | Description                                                                                                                                                                                                                                                                                                                                                                    |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [buildProductionImages](functions/buildProductionImages.md) | Builds (and with `push`, publishes) the images the production compose file runs — and whatever they're built from — skipping anything unchanged.                                                                                                                                                                                                                               |
| [describeTarget](functions/describeTarget.md)               | How to name a config's target and host in output, e.g. `next (root@host)`.                                                                                                                                                                                                                                                                                                     |
| [loadDeployConfig](functions/loadDeployConfig.md)           | Loads a deploy's settings: `env.remote`, then (for a target other than the default) `env.remote.<target>`'s values on top. `target` defaults to [selectedTarget](functions/selectedTarget.md).                                                                                                                                                                                 |
| [parseEnvFile](functions/parseEnvFile.md)                   | Parses `KEY=value` lines (comments and blanks skipped, quotes stripped).                                                                                                                                                                                                                                                                                                       |
| [remotePayload](functions/remotePayload.md)                 | What's piped to `ssh <host> 'bash -s'`: an optional `sudo -i` (unless `REMOTE_SUDO=0` in env.remote), every env.remote value exported (compose interpolates `$CONTAINER_REGISTRY`), `SUDO` for non-docker root steps, `docker_cmd` for docker/compose (sudo passes `CONTAINER_REGISTRY`, `SAF_COLOR` and `SAF_DATA_DIR` through, for compose to interpolate), then the script. |
| [runRemote](functions/runRemote.md)                         | Runs `script` on the server over ssh, with env.remote available.                                                                                                                                                                                                                                                                                                               |
| [selectedTarget](functions/selectedTarget.md)               | The target named by `SAF_DEPLOY_TARGET` (set by `--target`), if any.                                                                                                                                                                                                                                                                                                           |
| [syncAssets](functions/syncAssets.md)                       | Uploads `remote-assets/` to `REMOTE_ASSETS_FOLDER_PATH`: zip, sftp to `REMOTE_ZIP_PATH`, then unzip and rsync on the server (rsync keeps directory inodes, so containers' bind mounts survive).                                                                                                                                                                                |
| [targetEnvFile](functions/targetEnvFile.md)                 | Where a target's overrides live: `env.remote.<target>`.                                                                                                                                                                                                                                                                                                                        |
