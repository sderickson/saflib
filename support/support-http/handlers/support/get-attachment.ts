import { createHandler } from "@saflib/express";
import createError from "http-errors";
import { SupportAttachmentNotFoundError } from "@saflib/support-db";
import { getAttachment } from "@saflib/support-db/queries/support-attachment/get-attachment";
import { supportServiceStorage } from "../../context.ts";
import { getOwnTicket } from "#internal/own-ticket.ts";
import { attachmentResponseHeaders } from "#internal/attachment-files.ts";

/** An attachment's bytes, only to the ticket's owner; 404 otherwise. */
export const getSupportAttachmentHandler = createHandler(async (req, res) => {
  const { dbKey } = supportServiceStorage.getStore()!;
  const ticket = await getOwnTicket(dbKey, req.params.id as string);
  const { result, error } = await getAttachment(dbKey, ticket.id, req.params.attachmentId as string);
  if (error) {
    switch (true) {
      case error instanceof SupportAttachmentNotFoundError:
        throw createError(404);
      default:
        throw error satisfies never;
    }
  }
  res.status(200).set(attachmentResponseHeaders(result.filename, result.content_type)).send(result.data);
});
