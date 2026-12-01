import type { NextFunction, Request, RequestHandler, Response } from "express";

/**
 * Promisified Express handler. Not `@saflib/express`'s: `@saflib/node`
 * depends on this package (for the log buffer) and `@saflib/express` on
 * `@saflib/node`, so importing it here would be a cycle.
 */
export function createHandler(
  handler: (req: Request, res: Response, next: NextFunction) => Promise<void>,
): RequestHandler {
  return (req, res, next) => {
    handler(req, res, next).catch(next);
  };
}
