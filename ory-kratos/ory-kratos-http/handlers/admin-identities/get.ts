import createError from "http-errors";
import { createHandler } from "@saflib/express";
import type { KratosAdminResponseBody } from "@saflib/ory-kratos-spec";
import { kratosAdminStorage } from "../../context.ts";

/** `GET /admin/identities/{id}`: one person, with second factors. */
export const getIdentityAdminHandler = createHandler(async (req, res) => {
  const { directory } = kratosAdminStorage.getStore()!;
  const result = await directory.get(String(req.params.id));
  if (!result.ok) {
    if (result.status === 404) throw createError(404, "User not found");
    throw createError(502, "Identity service error");
  }
  const { ok: _ok, ...body } = result;
  res
    .status(200)
    .json(body satisfies KratosAdminResponseBody["getIdentityAdmin"][200]);
});
