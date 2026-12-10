import type { operations } from "./dist/openapi.d.ts";
import type { ExtractRequestBody, ExtractResponseBody } from "@saflib/openapi";

/** Every support route by URL path and method, for typed clients (`createSafClient<paths>`). */
export type { paths } from "./dist/openapi.d.ts";

/** Response bodies for support routes, by operationId and status. */
export type SupportResponseBody = ExtractResponseBody<operations>;

/** Request bodies for support routes, by operationId. */
export type SupportRequestBody = ExtractRequestBody<operations>;
