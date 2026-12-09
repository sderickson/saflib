import { createHandler } from "@saflib/express";
import createError from "http-errors";
import type { ResponseBody } from "@saflib/support-spec/operations/getSupportTicketAdmin";
import { SupportTicketNotFoundError } from "@saflib/support-db";
import { getTicket } from "@saflib/support-db/queries/support-ticket/get-ticket";
import { listMessages } from "@saflib/support-db/queries/support-message/list-messages";
import { listNotes } from "@saflib/support-db/queries/support-note/list-notes";
import { listDrafts } from "@saflib/support-db/queries/support-draft/list-drafts";
import { listAttachments } from "@saflib/support-db/queries/support-attachment/list-attachments";
import { getContext } from "@saflib/support-db/queries/support-context/get-context";
import { supportServiceStorage } from "../../context.ts";
import { contextToResponse } from "../support/_helpers.ts";
import { draftToResponse, messageToAdminResponse, noteToResponse, ticketToAdminResponse } from "./_helpers.ts";

/** A ticket with its thread, staff notes, drafts and context. */
export const getSupportTicketAdminHandler = createHandler(async (req, res) => {
  const { dbKey } = supportServiceStorage.getStore()!;
  const id = req.params.id as string;
  const { result: ticket, error } = await getTicket(dbKey, id);
  if (error) {
    switch (true) {
      case error instanceof SupportTicketNotFoundError:
        throw createError(404);
      default:
        throw error satisfies never;
    }
  }
  const { result: messages, error: messagesError } = await listMessages(dbKey, id);
  if (messagesError) throw messagesError satisfies never;
  const { result: notes, error: notesError } = await listNotes(dbKey, id);
  if (notesError) throw notesError satisfies never;
  const { result: drafts, error: draftsError } = await listDrafts(dbKey, id);
  if (draftsError) throw draftsError satisfies never;
  const { result: attachments, error: attachmentsError } = await listAttachments(dbKey, id);
  if (attachmentsError) throw attachmentsError satisfies never;
  const { result: context, error: contextError } = await getContext(dbKey, id);
  if (contextError) {
    switch (true) {
      // Written with the ticket; missing only if the ticket is gone.
      case contextError instanceof SupportTicketNotFoundError:
        throw createError(404);
      default:
        throw contextError satisfies never;
    }
  }
  const response: ResponseBody["getSupportTicketAdmin"][200] = {
    ticket: ticketToAdminResponse(ticket, drafts.filter((d) => d.status === "pending").length),
    messages: messages.map((m) => messageToAdminResponse(m, attachments)),
    notes: notes.map(noteToResponse),
    drafts: drafts.map(draftToResponse),
    context: contextToResponse(context),
  };
  res.status(200).json(response);
});
