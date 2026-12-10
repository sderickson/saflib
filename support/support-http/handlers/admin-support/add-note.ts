import { createHandler } from "@saflib/express";
import createError from "http-errors";
import type { RequestBody, ResponseBody } from "@saflib/support-spec/operations/addSupportNoteAdmin";
import { SupportTicketNotFoundError } from "@saflib/support-db";
import { addNote } from "@saflib/support-db/queries/support-note/add-note";
import { supportServiceStorage } from "../../context.ts";
import { currentUserId } from "#internal/own-ticket.ts";
import { noteToResponse } from "./_helpers.ts";

/** Add a staff-only note, authored by the signed-in admin. */
export const addSupportNoteAdminHandler = createHandler(async (req, res) => {
  const { dbKey } = supportServiceStorage.getStore()!;
  const body: RequestBody["addSupportNoteAdmin"] = req.body;
  const { result, error } = await addNote(dbKey, {
    ticketId: req.params.id as string,
    body: body.body,
    author: `user:${currentUserId()}`,
    authorLabel: null,
  });
  if (error) {
    switch (true) {
      case error instanceof SupportTicketNotFoundError:
        throw createError(404);
      default:
        throw error satisfies never;
    }
  }
  const response: ResponseBody["addSupportNoteAdmin"][201] = { note: noteToResponse(result) };
  res.status(201).json(response);
});
