import express, { type IRouter } from "express";
import { createOperationScopedMiddleware } from "@saflib/express";
import { attachmentUploadOptions } from "#internal/attachment-files.ts";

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
import { operationJsonSpec as attachSupportOperationJsonSpec } from "@saflib/support-spec/operations/attachSupportFiles";
import { attachSupportFilesHandler } from "./attach.ts";
import { operationJsonSpec as getAttachmentSupportOperationJsonSpec } from "@saflib/support-spec/operations/getSupportAttachment";
import { getSupportAttachmentHandler } from "./get-attachment.ts";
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
  router.post(
    "/support/tickets/:id/messages/:messageId/attachments",
    ...createOperationScopedMiddleware(
      attachSupportOperationJsonSpec,
      { fileUploader: attachmentUploadOptions },
    ),
    attachSupportFilesHandler,
  );
  router.get(
    "/support/tickets/:id/attachments/:attachmentId",
    ...createOperationScopedMiddleware(
      getAttachmentSupportOperationJsonSpec,
    ),
    getSupportAttachmentHandler,
  );
  // END WORKFLOW AREA

  return router;
}
