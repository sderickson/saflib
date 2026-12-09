import express, { type IRouter } from "express";
import { registerRoute } from "#handlers/_register-route.ts";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as listOpsSupportTicketsSpec } from "@saflib/ops-spec/operations/listOpsSupportTickets";
import { listOpsSupportTicketsHandler } from "./list.ts";
import { operationJsonSpec as getOpsSupportTicketSpec } from "@saflib/ops-spec/operations/getOpsSupportTicket";
import { getOpsSupportTicketHandler } from "./get.ts";
import { operationJsonSpec as createOpsSupportDraftSpec } from "@saflib/ops-spec/operations/createOpsSupportDraft";
import { createOpsSupportDraftHandler } from "./create-draft.ts";
import { operationJsonSpec as addOpsSupportNoteSpec } from "@saflib/ops-spec/operations/addOpsSupportNote";
import { addOpsSupportNoteHandler } from "./add-note.ts";
// END WORKFLOW AREA

/** Ops routes for support tickets. Each operation is mounted from its own spec. */
export function createSupportRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  registerRoute(router, listOpsSupportTicketsSpec, listOpsSupportTicketsHandler);
  registerRoute(router, getOpsSupportTicketSpec, getOpsSupportTicketHandler);
  registerRoute(router, createOpsSupportDraftSpec, createOpsSupportDraftHandler);
  registerRoute(router, addOpsSupportNoteSpec, addOpsSupportNoteHandler);
  // END WORKFLOW AREA

  return router;
}
