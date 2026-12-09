import { createHandler } from "@saflib/express";
import type { RequestBody, ResponseBody } from "@saflib/support-spec/operations/updateSupportTicket";
import { SupportTicketNotFoundError } from "@saflib/support-db";
import { updateTicket, type UpdateTicketPatch } from "@saflib/support-db/queries/support-ticket/update-ticket";
import createError from "http-errors";
import { supportServiceStorage } from "../../context.ts";
import { getOwnTicket } from "#internal/own-ticket.ts";
import { ticketToUserResponse } from "./_helpers.ts";

/**
 * Close or reopen one of the user's tickets, or toggle its email updates.
 * Closing records the user as the closer; reopening clears it.
 */
export const updateSupportTicketHandler = createHandler(async (req, res) => {
  const { dbKey } = supportServiceStorage.getStore()!;
  const ticket = await getOwnTicket(dbKey, req.params.id as string);
  const body: RequestBody["updateSupportTicket"] = req.body;
  const patch: UpdateTicketPatch = {};
  if (body.email_updates !== undefined) patch.email_updates = body.email_updates;
  if (body.status === "closed" && ticket.status !== "closed") {
    patch.status = "closed";
    patch.closed_by = "user";
  } else if (body.status === "open" && ticket.status === "closed") {
    patch.status = "open";
    patch.closed_by = null;
    patch.reminder_sent_at = null;
  }
  const { result, error } = await updateTicket(dbKey, ticket.id, patch);
  if (error) {
    switch (true) {
      case error instanceof SupportTicketNotFoundError:
        throw createError(404);
      default:
        throw error satisfies never;
    }
  }
  const response: ResponseBody["updateSupportTicket"][200] = { ticket: ticketToUserResponse(result) };
  res.status(200).json(response);
});
