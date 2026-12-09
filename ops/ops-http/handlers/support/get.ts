import { createHandler } from "@saflib/express";
import type { OpsResponseBody } from "@saflib/ops-spec";
import createError from "http-errors";
import { opsServiceStorage } from "../../context.ts";

/** One support ticket with its thread, notes, drafts and context. */
export const getOpsSupportTicketHandler = createHandler(async function (req, res) {
  const { support } = opsServiceStorage.getStore()!;
  if (!support) throw createError(404, "This product has no support tickets");
  const ticket = await support.get(req.params.id as string);
  if (!ticket) throw createError(404, "No such ticket");
  const response: OpsResponseBody["getOpsSupportTicket"][200] = { ticket };
  res.status(200).json(response);
});
