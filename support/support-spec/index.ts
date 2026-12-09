import * as json from "./dist/openapi.json" with { type: "json" };
import type { operations } from "./dist/openapi.d.ts";
import {
  type ExtractRequestBody,
  type ExtractResponseBody,
  castJson,
} from "@saflib/openapi";

/** For validating Express requests and responses. */
export const jsonSpec = castJson(json);

/** Every support route by URL path and method, for typed clients (`createSafClient<paths>`). */
export type { paths } from "./dist/openapi.d.ts";

/** Response bodies for support routes, by operationId and status. */
export type SupportResponseBody = ExtractResponseBody<operations>;

/** Request bodies for support routes, by operationId. */
export type SupportRequestBody = ExtractRequestBody<operations>;
