import { createHandler } from "@saflib/express";
import type { RequestBody, ResponseBody } from "@saflib/support-spec/operations/replySupportTicket";
import { SupportTicketNotFoundError } from "@saflib/support-db";
import { addMessage } from "@saflib/support-db/queries/support-message/add-message";
import createError from "http-errors";
import { supportServiceStorage } from "../../context.ts";
import { getOwnTicket, hitWriteLimit } from "#internal/own-ticket.ts";
import { notifySafely } from "#internal/notify-safely.ts";
import { messageToResponse, ticketToUserResponse } from "./_helpers.ts";

/** The user replies; the ticket goes back to `open` (waiting on staff), reopening it if closed. */
export const replySupportTicketHandler = createHandler(async (req, res) => {
  const { dbKey, writeLimiter, notifier } = supportServiceStorage.getStore()!;
  const ticket = await getOwnTicket(dbKey, req.params.id as string);
  hitWriteLimit(writeLimiter, ticket.user_id);
  const body: RequestBody["replySupportTicket"] = req.body;
  const { result, error } = await addMessage(dbKey, {
    ticketId: ticket.id,
    authorKind: "user",
    authorUserId: ticket.user_id,
    body: body.body,
    status: "open",
  });
  if (error) {
    switch (true) {
      case error instanceof SupportTicketNotFoundError:
        throw createError(404);
      default:
        throw error satisfies never;
    }
  }
  await notifySafely(notifier && (() => notifier.userWrote(result.ticket, "replied")));
  const response: ResponseBody["replySupportTicket"][201] = {
    ticket: ticketToUserResponse(result.ticket),
    message: messageToResponse(result.message),
  };
  res.status(201).json(response);
});
