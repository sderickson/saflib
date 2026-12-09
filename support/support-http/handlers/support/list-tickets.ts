import { createHandler } from "@saflib/express";
import type { ResponseBody } from "@saflib/support-spec/operations/listSupportTickets";
import { listTicketsForUser } from "@saflib/support-db/queries/support-ticket/list-tickets-for-user";
import { supportServiceStorage } from "../../context.ts";
import { currentUserId } from "#internal/own-ticket.ts";
import { ticketToUserResponse } from "./_helpers.ts";

/** The signed-in user's tickets, most recently updated first. */
export const listSupportTicketsHandler = createHandler(async (_req, res) => {
  const { dbKey } = supportServiceStorage.getStore()!;
  const { result, error } = await listTicketsForUser(dbKey, currentUserId());
  if (error) throw error satisfies never;
  const response: ResponseBody["listSupportTickets"][200] = { tickets: result.map(ticketToUserResponse) };
  res.status(200).json(response);
});
