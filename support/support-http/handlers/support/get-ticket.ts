import { createHandler } from "@saflib/express";
import type { ResponseBody } from "@saflib/support-spec/operations/getSupportTicket";
import { SupportTicketNotFoundError } from "@saflib/support-db";
import { listMessages } from "@saflib/support-db/queries/support-message/list-messages";
import { getContext } from "@saflib/support-db/queries/support-context/get-context";
import { supportServiceStorage } from "../../context.ts";
import { getOwnTicket } from "#internal/own-ticket.ts";
import { contextToResponse, messageToResponse, ticketToUserResponse } from "./_helpers.ts";

/** One of the user's tickets with its thread and context; 404 if it isn't theirs. */
export const getSupportTicketHandler = createHandler(async (req, res) => {
  const { dbKey } = supportServiceStorage.getStore()!;
  const ticket = await getOwnTicket(dbKey, req.params.id as string);
  const { result: messages, error: messagesError } = await listMessages(dbKey, ticket.id);
  if (messagesError) throw messagesError satisfies never;
  const { result: context, error: contextError } = await getContext(dbKey, ticket.id);
  if (contextError) {
    switch (true) {
      // Written with the ticket, so missing means the ticket is gone too.
      case contextError instanceof SupportTicketNotFoundError:
        throw contextError;
      default:
        throw contextError satisfies never;
    }
  }
  const response: ResponseBody["getSupportTicket"][200] = {
    ticket: ticketToUserResponse(ticket),
    messages: messages.map(messageToResponse),
    context: contextToResponse(context),
  };
  res.status(200).json(response);
});
