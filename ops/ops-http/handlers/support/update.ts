import { createHandler } from "@saflib/express";
import type { OpsRequestBody, OpsResponseBody } from "@saflib/ops-spec";
import createError from "http-errors";
import { opsServiceStorage } from "../../context.ts";

/** Set a ticket's assignee, verifier or work status. */
export const updateOpsSupportTicketHandler = createHandler(async function (req, res) {
  const { support } = opsServiceStorage.getStore()!;
  if (!support) throw createError(404, "This product has no support tickets");
  const body: OpsRequestBody["updateOpsSupportTicket"] = req.body;
  const ticket = await support.update(req.params.id as string, body);
  if (!ticket) throw createError(404, "No such ticket");
  const response: OpsResponseBody["updateOpsSupportTicket"][200] = { ticket };
  res.status(200).json(response);
});
