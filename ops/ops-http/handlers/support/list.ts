import { createHandler } from "@saflib/express";
import type { OpsResponseBody } from "@saflib/ops-spec";
import createError from "http-errors";
import { opsServiceStorage } from "../../context.ts";
import { parseStatuses } from "./_helpers.ts";

/** Support tickets for an agent, `open` first. */
export const listOpsSupportTicketsHandler = createHandler(async function (req, res) {
  const { support } = opsServiceStorage.getStore()!;
  if (!support) throw createError(404, "This product has no support tickets");
  const tickets = await support.list({ statuses: parseStatuses(req.query.status) });
  const response: OpsResponseBody["listOpsSupportTickets"][200] = { tickets };
  res.status(200).json(response);
});
