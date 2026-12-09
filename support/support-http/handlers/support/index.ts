import express, { type IRouter } from "express";
import { createOperationScopedMiddleware } from "@saflib/express";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as createSupportTicketOperationJsonSpec } from "@saflib/support-spec/operations/createSupportTicket";
import { createSupportTicketHandler } from "./create-ticket.ts";
import { operationJsonSpec as listSupportTicketsOperationJsonSpec } from "@saflib/support-spec/operations/listSupportTickets";
import { listSupportTicketsHandler } from "./list-tickets.ts";
import { operationJsonSpec as getSupportTicketOperationJsonSpec } from "@saflib/support-spec/operations/getSupportTicket";
import { getSupportTicketHandler } from "./get-ticket.ts";
import { operationJsonSpec as updateSupportTicketOperationJsonSpec } from "@saflib/support-spec/operations/updateSupportTicket";
import { updateSupportTicketHandler } from "./update-ticket.ts";
import { operationJsonSpec as replySupportTicketOperationJsonSpec } from "@saflib/support-spec/operations/replySupportTicket";
import { replySupportTicketHandler } from "./reply.ts";
// END WORKFLOW AREA

/**
 * The signed-in user's own ticket routes (`/support/tickets*`). Each route
 * uses its own operation OpenAPI fragment.
 */
export function createSupportTicketsRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  router.post(
    "/support/tickets",
    ...createOperationScopedMiddleware(
      createSupportTicketOperationJsonSpec,
    ),
    createSupportTicketHandler,
  );
  router.get(
    "/support/tickets",
    ...createOperationScopedMiddleware(
      listSupportTicketsOperationJsonSpec,
    ),
    listSupportTicketsHandler,
  );
  router.get(
    "/support/tickets/:id",
    ...createOperationScopedMiddleware(
      getSupportTicketOperationJsonSpec,
    ),
    getSupportTicketHandler,
  );
  router.patch(
    "/support/tickets/:id",
    ...createOperationScopedMiddleware(
      updateSupportTicketOperationJsonSpec,
    ),
    updateSupportTicketHandler,
  );
  router.post(
    "/support/tickets/:id/messages",
    ...createOperationScopedMiddleware(
      replySupportTicketOperationJsonSpec,
    ),
    replySupportTicketHandler,
  );
  // END WORKFLOW AREA

  return router;
}
