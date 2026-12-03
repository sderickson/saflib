import { AsyncLocalStorage } from "node:async_hooks";
import type { IdentityDirectory, ResolveProfiles } from "./lib/identity-directory.ts";

/** What the admin identity handlers need, set per router by `createKratosAdminRouter`. */
export interface KratosAdminContext {
  /** Names (and org/role) for identities; Kratos only stores the email. */
  resolveProfiles?: ResolveProfiles;
  /** This router's identity directory (it caches the identity list). */
  directory: IdentityDirectory;
}

export const kratosAdminStorage = new AsyncLocalStorage<KratosAdminContext>();
