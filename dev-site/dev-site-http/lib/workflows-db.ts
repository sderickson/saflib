import { workflowsDbManager } from "@saflib/workflows-db/instances";

// A local dev tool, not a server: default to a real on-disk db so runs
// persist across dev-site restarts, without requiring deployment env vars
// to be configured first (same defaults the workflows CLI uses).
process.env.DEPLOYMENT_NAME ??= "local";
process.env.ALLOW_DB_CREATION ??= "true";

let _workflowsDbKey:
  ReturnType<typeof workflowsDbManager.connect> | undefined;

/**
 * The workflow engine's database, where its runs are.
 *
 * `onDisk: true` (the default) writes into the package's own `data/`
 * folder — fine on a host checkout, but inside the docker container that
 * package dir is the bind-mounted `/repo` (see `dev-site.env` from
 * `saf-dev-site prepare` / DEV_SITE_SAFLIB_ROOT for the same class of
 * problem with @saflib/templates).
 * Writing a heavily-written sqlite file onto a macOS bind mount from a
 * Linux container risks the same mmap/locking trouble as sharing
 * node_modules did (see docker-entrypoint.sh) — so docker-compose points
 * this at a container-only named volume instead, via WORKFLOWS_DB_PATH.
 *
 * Connected lazily on first call, then memoized — NOT at module load: the
 * container's own service-name/logging context isn't set up yet at import
 * time (`DbManager.connect`'s own logger setup throws "Service name is not
 * set" if called that early), and the `workflow-runs` handlers need the exact
 * same connection the mounted router uses, to read the same runs.
 */
export function getWorkflowsDbKey() {
  _workflowsDbKey ??= workflowsDbManager.connect(
    process.env.WORKFLOWS_DB_PATH
      ? { onDisk: process.env.WORKFLOWS_DB_PATH }
      : { onDisk: true },
  );
  return _workflowsDbKey;
}
