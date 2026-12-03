import createError from "http-errors";
import { createHandler } from "@saflib/express";
import type { IdentitySummary, KratosAdminRequestBody, KratosAdminResponseBody } from "@saflib/ory-kratos-spec";
import { kratosAdminStorage } from "../../context.ts";
import { toIdentitySummary } from "../../lib/identity-directory.ts";
import { fetchKratosIdentitiesByIds } from "../../lib/kratos-admin-lists.ts";

/** `POST /admin/identities/lookup`: ids → names and emails, for display. */
export const lookupIdentitiesAdminHandler = createHandler(async (req, res) => {
  const { resolveProfiles } = kratosAdminStorage.getStore()!;
  const { ids } = req.body as KratosAdminRequestBody["lookupIdentitiesAdmin"];
  const result = await fetchKratosIdentitiesByIds(ids);
  if (!result.ok) {
    throw createError(502, "Identity service error");
  }
  const rawById = new Map(
    result.identities.map((raw) => [(raw as { id?: unknown }).id, raw]),
  );
  const foundIds = [...rawById.keys()].filter((id): id is string => typeof id === "string");
  const profiles =
    foundIds.length > 0 && resolveProfiles
      ? await resolveProfiles(foundIds)
      : {};
  const identities = foundIds
    .map((id) => toIdentitySummary(rawById.get(id), profiles[id]))
    .filter((s): s is IdentitySummary => s !== null);
  res.status(200).json({
    identities,
  } satisfies KratosAdminResponseBody["lookupIdentitiesAdmin"][200]);
});
