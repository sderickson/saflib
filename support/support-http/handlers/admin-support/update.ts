import { createHandler } from "@saflib/express";
import createError from "http-errors";
import type { RequestBody, ResponseBody } from "@saflib/support-spec/operations/updateSupportTicketAdmin";
import { SupportTicketNotFoundError } from "@saflib/support-db";
import { updateTicket, type UpdateTicketPatch } from "@saflib/support-db/queries/support-ticket/update-ticket";
import { supportServiceStorage } from "../../context.ts";
import { countPendingDrafts, ticketToAdminResponse } from "./_helpers.ts";

/** Change a ticket's status (closing records staff) or assignee. */
export const updateSupportTicketAdminHandler = createHandler(async (req, res) => {
  const { dbKey } = supportServiceStorage.getStore()!;
  const body: RequestBody["updateSupportTicketAdmin"] = req.body;
  const patch: UpdateTicketPatch = {};
  if (body.status) {
    patch.status = body.status;
    patch.closed_by = body.status === "closed" ? "staff" : null;
    patch.reminder_sent_at = null;
  }
  if (body.assignee_user_id !== undefined) patch.assignee_user_id = body.assignee_user_id;
  const { result, error } = await updateTicket(dbKey, req.params.id as string, patch);
  if (error) {
    switch (true) {
      case error instanceof SupportTicketNotFoundError:
        throw createError(404);
      default:
        throw error satisfies never;
    }
  }
  const response: ResponseBody["updateSupportTicketAdmin"][200] = {
    ticket: ticketToAdminResponse(result, await countPendingDrafts(dbKey, result.id)),
  };
  res.status(200).json(response);
});
