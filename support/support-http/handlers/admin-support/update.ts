import { createHandler } from "@saflib/express";
import createError from "http-errors";
import type { RequestBody, ResponseBody } from "@saflib/support-spec/operations/updateSupportTicketAdmin";
import { SupportTicketNotFoundError } from "@saflib/support-db";
import { getTicket } from "@saflib/support-db/queries/support-ticket/get-ticket";
import { updateTicket, type UpdateTicketPatch } from "@saflib/support-db/queries/support-ticket/update-ticket";
import { supportServiceStorage } from "../../context.ts";
import { countPendingDrafts, ticketToAdminResponse } from "./_helpers.ts";

/**
 * Change a ticket's status (closing records staff), assignee, work status or
 * verifier. Assigning an unassigned ticket makes it `assigned`; unassigning
 * an `assigned` one makes it `unassigned` (unless `work_status` says
 * otherwise).
 */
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
  if (body.verifier_user_id !== undefined) patch.verifier_user_id = body.verifier_user_id;
  if (body.work_status) {
    patch.work_status = body.work_status;
  } else if (body.assignee_user_id !== undefined) {
    const { result: current } = await getTicket(dbKey, req.params.id as string);
    if (current?.work_status === "unassigned" && body.assignee_user_id) patch.work_status = "assigned";
    if (current?.work_status === "assigned" && !body.assignee_user_id) patch.work_status = "unassigned";
  }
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
