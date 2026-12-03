import { Router } from "express";
import { kratosAdminStorage, type KratosAdminContext } from "./context.ts";
import { createIdentityDirectory } from "./lib/identity-directory.ts";
import { groupRouterMounts, type GroupRouterMount } from "./routers.ts";

/** Options for {@link createKratosAdminRouter}. */
export interface KratosAdminRouterOptions {
  /** Names (and org/role) for identities; Kratos only stores the email. */
  resolveProfiles?: KratosAdminContext["resolveProfiles"];
  /** The handler groups to mount; defaults to all of them (route tests mount one). */
  mounts?: GroupRouterMount[];
}

/**
 * Site-admin identity routes, mounted on the product's API (every group in
 * `routers.ts`):
 * - `POST /admin/identities/lookup`: ids → names and emails, for display.
 * - `GET /admin/identities`: list and search, for the Users page.
 * - `GET /admin/identities/{id}`: one person, with second factors.
 */
export function createKratosAdminRouter(options: KratosAdminRouterOptions = {}): Router {
  const context: KratosAdminContext = {
    resolveProfiles: options.resolveProfiles,
    directory: createIdentityDirectory(options.resolveProfiles),
  };
  const router = Router();
  router.use("/admin/identities", (_req, _res, next) => {
    kratosAdminStorage.run(context, () => next());
  });
  for (const mount of options.mounts ?? groupRouterMounts()) {
    router.use(mount.createRouter());
  }
  return router;
}
