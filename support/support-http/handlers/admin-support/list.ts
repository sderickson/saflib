import { createHandler } from "@saflib/express";
import type { ResponseBody } from "@saflib/support-spec/operations/listSupportTicketsAdmin";
import type { SupportTicketStatus } from "@saflib/support-db";
import { listTickets } from "@saflib/support-db/queries/support-ticket/list-tickets";
import { supportServiceStorage } from "../../context.ts";
import { ticketToAdminResponse } from "./_helpers.ts";

/** Tickets for staff, filtered by status and assignee. */
export const listSupportTicketsAdminHandler = createHandler(async (req, res) => {
  const { dbKey } = supportServiceStorage.getStore()!;
  const raw = req.query.status;
  const statuses = (Array.isArray(raw) ? raw : typeof raw === "string" ? raw.split(",") : [])
    .map(String)
    .filter(Boolean) as SupportTicketStatus[];
  const assignee = typeof req.query.assignee === "string" && req.query.assignee ? req.query.assignee : undefined;
  const { result, error } = await listTickets(dbKey, { statuses, assignee });
  if (error) throw error satisfies never;
  const response: ResponseBody["listSupportTicketsAdmin"][200] = {
    tickets: result.map((t) => ticketToAdminResponse(t, t.pending_drafts)),
  };
  res.status(200).json(response);
});
