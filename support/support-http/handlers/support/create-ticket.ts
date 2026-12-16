import { createHandler } from "@saflib/express";
import createError from "http-errors";
import type { RequestBody, ResponseBody } from "@saflib/support-spec/operations/createSupportTicket";
import { createTicket } from "@saflib/support-db/queries/support-ticket/create-ticket";
import { supportServiceStorage } from "../../context.ts";
import { contextFits } from "#internal/context-size.ts";
import { currentUserId, hitWriteLimit } from "#internal/own-ticket.ts";
import { notifySafely } from "#internal/notify-safely.ts";
import { messageToResponse, ticketToUserResponse } from "./_helpers.ts";

/** File a ticket for the signed-in user, with the context the dialog showed them. */
export const createSupportTicketHandler = createHandler(async (req, res) => {
  const { dbKey, writeLimiter, notifier, ticketIdPrefix } = supportServiceStorage.getStore()!;
  const userId = currentUserId();
  const body: RequestBody["createSupportTicket"] = req.body;
  if (!contextFits(body.context)) throw createError(413, "The attached context is too large.");
  hitWriteLimit(writeLimiter, userId);

  const { result, error } = await createTicket(dbKey, {
    userId,
    subject: body.subject,
    body: body.body,
    emailUpdates: body.email_updates,
    context: { defaults: body.context.defaults, product: body.context.product },
    idPrefix: ticketIdPrefix,
  });
  if (error) throw error satisfies never;
  await notifySafely(notifier && (() => notifier.userWrote(result.ticket, "created")));

  const response: ResponseBody["createSupportTicket"][201] = {
    ticket: ticketToUserResponse(result.ticket),
    message: messageToResponse(result.message),
  };
  res.status(201).json(response);
});
