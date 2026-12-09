import { createHandler } from "@saflib/express";
import createError from "http-errors";
import type { RequestBody, ResponseBody } from "@saflib/support-spec/operations/replySupportTicketAdmin";
import { SupportDraftNotFoundError, SupportTicketNotFoundError } from "@saflib/support-db";
import { addMessage } from "@saflib/support-db/queries/support-message/add-message";
import { sendDraft } from "@saflib/support-db/queries/support-draft/send-draft";
import { supportServiceStorage } from "../../context.ts";
import { currentUserId } from "#internal/own-ticket.ts";
import { notifySafely } from "#internal/notify-safely.ts";
import { countPendingDrafts, messageToAdminResponse, ticketToAdminResponse } from "./_helpers.ts";

/** Send a staff reply, from scratch or from a pending draft as edited, and tell the user. */
export const replySupportTicketAdminHandler = createHandler(async (req, res) => {
  const { dbKey, notifier } = supportServiceStorage.getStore()!;
  const staffUserId = currentUserId();
  const ticketId = req.params.id as string;
  const body: RequestBody["replySupportTicketAdmin"] = req.body;

  let sent;
  if (body.draft_id) {
    const { result, error } = await sendDraft(dbKey, {
      ticketId,
      draftId: body.draft_id,
      body: body.body,
      staffUserId,
      status: body.status,
    });
    if (error) {
      switch (true) {
        case error instanceof SupportDraftNotFoundError:
          throw createError(404, "Not a pending draft on this ticket.");
        default:
          throw error satisfies never;
      }
    }
    sent = result;
  } else {
    const { result, error } = await addMessage(dbKey, {
      ticketId,
      authorKind: "staff",
      authorUserId: staffUserId,
      body: body.body,
      status: body.status,
    });
    if (error) {
      switch (true) {
        case error instanceof SupportTicketNotFoundError:
          throw createError(404);
        default:
          throw error satisfies never;
      }
    }
    sent = result;
  }

  await notifySafely(notifier && (() => notifier.staffReplied(sent.ticket)));
  const response: ResponseBody["replySupportTicketAdmin"][201] = {
    ticket: ticketToAdminResponse(sent.ticket, await countPendingDrafts(dbKey, ticketId)),
    message: messageToAdminResponse(sent.message),
  };
  res.status(201).json(response);
});
