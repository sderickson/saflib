import createError from "http-errors";
import { createHandler } from "@saflib/express";
import type { KratosAdminResponseBody } from "@saflib/ory-kratos-spec";
import { kratosAdminStorage } from "../../context.ts";
import { matchesIdentitySearch } from "../../lib/identity-directory.ts";

/** `GET /admin/identities`: list and search, for the Users page. */
export const listIdentitiesAdminHandler = createHandler(async (req, res) => {
  const { directory } = kratosAdminStorage.getStore()!;
  const q = typeof req.query.q === "string" ? req.query.q : "";
  const limit = Math.min(Math.max(Number(req.query.limit ?? 50) || 50, 1), 100);
  const offset = Math.max(Number(req.query.cursor ?? 0) || 0, 0);
  let all;
  try {
    all = await directory.all();
  } catch {
    throw createError(502, "Identity service error");
  }
  // Admins are pinned to the top (who can reach the admin is worth
  // seeing at a glance); otherwise the directory's order.
  const found = q ? all.filter((r) => matchesIdentitySearch(r, q)) : all;
  const matching = [...found.filter((r) => r.admin), ...found.filter((r) => !r.admin)];
  const page = matching.slice(offset, offset + limit);
  const nextOffset = offset + page.length;
  res.status(200).json({
    identities: page,
    next_cursor: nextOffset < matching.length ? String(nextOffset) : null,
    total: matching.length,
  } satisfies KratosAdminResponseBody["listIdentitiesAdmin"][200]);
});
