import type { Auth } from "@saflib/node";
import type { Request } from "express";

/**
 * Where a product's signed-in users come from, when that isn't Kratos. See
 * {@link setAuthProvider}.
 */
export interface AuthProvider {
  /**
   * Who a request is signed in as, or `undefined` for nobody. Read it from
   * something a caller can't forge (the product's own session, or a header
   * its edge strips from clients). A throw fails the request.
   *
   * Set `mfaCompleted` only when this session passed a second factor:
   * site-admin operations require it.
   */
  resolveSession(req: Request): Promise<Auth | undefined>;
  /**
   * A user looked up by id, for work done on their behalf with no session
   * (jobs, internal calls). `null` only when the user is definitely gone or
   * disabled; throw for a failed lookup, so callers can retry. `mfaCompleted`
   * is ignored: it comes from the identity assertion.
   */
  resolveIdentity(userId: string): Promise<Auth | null>;
}

let provider: AuthProvider | undefined;

/**
 * Use the product's own sign-in instead of Kratos for every request's `auth`.
 * Call once at startup, before the app handles requests. `undefined` goes
 * back to Kratos (tests).
 *
 * Kratos's session cookie and identity header are ignored while a provider is
 * set. Identity assertions are still verified the same way.
 */
export function setAuthProvider(next: AuthProvider | undefined): void {
  provider = next;
}

/** The provider set by {@link setAuthProvider}, if any. */
export function getAuthProvider(): AuthProvider | undefined {
  return provider;
}
