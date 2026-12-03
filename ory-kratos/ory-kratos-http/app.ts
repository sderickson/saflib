import express from "express";
import {
  createInternalMiddleware,
  createErrorMiddleware,
} from "@saflib/express";
import type { KratosActionHandler } from "./lib/actions.ts";
import type { KratosCourierCallbacks } from "./lib/courier-callbacks.ts";
import { makePostKratosActionHandler } from "./lib/post-kratos-action.ts";
import { createPostKratosCourierHandler } from "./lib/post-kratos-courier.ts";

export interface CreateOryKratosAppOptions {
  courierCallbacks?: KratosCourierCallbacks;
  /**
   * @deprecated Use {@link CreateOryKratosAppOptions.courierCallbacks} instead.
   * If both are set, `courierCallbacks` wins.
   */
  callbacks?: KratosCourierCallbacks;
  actionHandler?: KratosActionHandler;
}

/**
 * Express app for the Ory Kratos HTTP courier callback only (internal network).
 */
export function createOryKratosApp(options: CreateOryKratosAppOptions = {}) {
  const courierCallbacks =
    options.courierCallbacks ?? options.callbacks ?? {};
  const app = express();
  app.use(createInternalMiddleware());
  app.post(
    "/email/kratos-courier",
    createPostKratosCourierHandler(courierCallbacks),
  );
  if (options.actionHandler) {
    app.post(
      "/kratos/action",
      makePostKratosActionHandler(options.actionHandler),
    );
  }
  app.use(createErrorMiddleware());
  return app;
}
