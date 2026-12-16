import type { Handler, NextFunction, Request, Response } from "express";
import { makeRegisterRoute, type SecurityResolver } from "@saflib/express";
import { opsTokenScopes } from "@saflib/ops-db";
import { carriesOpsToken } from "../auth/ops-token-resolver.ts";
import { opsServiceStorage } from "../context.ts";

/** Each router's resolver, keyed by the scopes a route requires. */
const chains = new WeakMap<SecurityResolver, Map<string, Handler[]>>();

function chainFor(resolver: SecurityResolver, scopes: string[]): Handler[] {
  let byScopes = chains.get(resolver);
  if (!byScopes) {
    byScopes = new Map();
    chains.set(resolver, byScopes);
  }
  const key = scopes.join(" ");
  let chain = byScopes.get(key);
  if (!chain) {
    chain = resolver.middleware(scopes);
    byScopes.set(key, chain);
  }
  return chain;
}

function runChain(chain: Handler[], req: Request, res: Response, next: NextFunction): void {
  let i = 0;
  const step = (err?: unknown): void => {
    if (err !== undefined || i >= chain.length) {
      next(err);
      return;
    }
    const handler = chain[i++]!;
    void Promise.resolve(handler(req, res, step)).catch(next);
  };
  step();
}

/**
 * The `ops-token` scheme for every ops route. Each `createOpsRouter` makes
 * its own resolver (its own rate limiters and database), but routes are
 * registered once per group router; this hands each request to the resolver
 * of the ops router serving it (from {@link opsServiceStorage}).
 */
const opsTokenSecurity: SecurityResolver = {
  scopes: opsTokenScopes,
  standalone: true,
  applies: carriesOpsToken,
  middleware: (scopes) => [
    (req, res, next) => {
      const { opsTokenResolver } = opsServiceStorage.getStore()!;
      runChain(chainFor(opsTokenResolver, scopes), req, res, next);
    },
  ],
};

/**
 * Mounts one ops operation at the method and path from its spec
 * (`operationJsonSpec` from `@saflib/ops-spec/operations/<id>`), with access
 * from its OpenAPI `security` (`session` or `ops-token`). Exported as
 * `registerOpsRoute` for a product's own ops routes, which it passes to
 * `createOpsRouter` as `routers`; their specs come from the product's spec
 * package.
 */
export const registerRoute = makeRegisterRoute({
  securityResolvers: { "ops-token": opsTokenSecurity },
});
