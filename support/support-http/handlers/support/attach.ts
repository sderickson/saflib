import { createHandler } from "@saflib/express";
import createError from "http-errors";
import type { ResponseBody } from "@saflib/support-spec/operations/attachSupportFiles";
import { SupportAttachmentLimitError, SupportMessageNotFoundError } from "@saflib/support-db";
import { addAttachments } from "@saflib/support-db/queries/support-attachment/add-attachments";
import { listMessages } from "@saflib/support-db/queries/support-message/list-messages";
import { supportServiceStorage } from "../../context.ts";
import { getOwnTicket } from "#internal/own-ticket.ts";
import { readCheckedAttachments } from "#internal/attachment-files.ts";
import { attachmentToResponse } from "./_helpers.ts";

/**
 * Attach files to a message the user wrote on their own ticket. 404 if the
 * ticket isn't theirs or the message isn't one of their own on it; 422 for
 * a type, total size or count over the limits.
 */
export const attachSupportFilesHandler = createHandler(async (req, res) => {
  const { dbKey } = supportServiceStorage.getStore()!;
  const ticket = await getOwnTicket(dbKey, req.params.id as string);
  const messageId = req.params.messageId as string;
  const { result: messages, error: messagesError } = await listMessages(dbKey, ticket.id);
  if (messagesError) throw messagesError satisfies never;
  if (!messages.some((m) => m.id === messageId && m.author_kind === "user")) throw createError(404);

  const uploaded = (Array.isArray(req.files) ? req.files : []).filter((f) => f.fieldname === "files");
  if (uploaded.length === 0) throw createError(400, "Attach at least one file.");
  const files = await readCheckedAttachments(uploaded);

  const { result, error } = await addAttachments(dbKey, { ticketId: ticket.id, messageId, files });
  if (error) {
    switch (true) {
      case error instanceof SupportMessageNotFoundError:
        throw createError(404);
      case error instanceof SupportAttachmentLimitError:
        throw createError(422, "A message can have at most 5 attachments.", { code: "TOO_MANY_FILES" });
      default:
        throw error satisfies never;
    }
  }
  const response: ResponseBody["attachSupportFiles"][201] = { attachments: result.map(attachmentToResponse) };
  res.status(201).json(response);
});
