// @ts-nocheck — scaffold placeholders until express/add-handler copies this file.
import express, { type IRouter } from "express";
import {
  createOperationScopedMiddleware,
  uploadToDiskOptions,
} from "@saflib/express";

// BEGIN WORKFLOW AREA handler-imports FOR express/add-handler
import { operationJsonSpec as listSupportTicketsAdminOperationJsonSpec } from "@saflib/support-spec/operations/listSupportTicketsAdmin";
import { listSupportTicketsAdminHandler } from "./list.ts";
import { operationJsonSpec as getSupportTicketAdminOperationJsonSpec } from "@saflib/support-spec/operations/getSupportTicketAdmin";
import { getSupportTicketAdminHandler } from "./get.ts";
import { operationJsonSpec as updateSupportTicketAdminOperationJsonSpec } from "@saflib/support-spec/operations/updateSupportTicketAdmin";
import { updateSupportTicketAdminHandler } from "./update.ts";
import { operationJsonSpec as replySupportTicketAdminOperationJsonSpec } from "@saflib/support-spec/operations/replySupportTicketAdmin";
import { replySupportTicketAdminHandler } from "./reply.ts";
import { operationJsonSpec as addSupportNoteAdminOperationJsonSpec } from "@saflib/support-spec/operations/addSupportNoteAdmin";
import { addSupportNoteAdminHandler } from "./add-note.ts";
import { operationJsonSpec as discardSupportDraftAdminOperationJsonSpec } from "@saflib/support-spec/operations/discardSupportDraftAdmin";
import { discardSupportDraftAdminHandler } from "./discard-draft.ts";
import { operationJsonSpec as getAttachmentAdminSupportOperationJsonSpec } from "@saflib/support-spec/operations/getSupportAttachmentAdmin";
import { getSupportAttachmentAdminHandler } from "./get-attachment.ts";
import { operationJsonSpec as setAttachmentAgentAccessAdminSupportOperationJsonSpec } from "@saflib/support-spec/operations/setSupportAttachmentAgentAccessAdmin";
import { setSupportAttachmentAgentAccessAdminHandler } from "./set-attachment-agent-access.ts";
// END WORKFLOW AREA

/**
 * admin-support routes. Each route uses its own operation OpenAPI fragment —
 * do not mount full `jsonSpec` on a shared prefix.
 */
export function createAdminSupportRouter(): IRouter {
  const router = express.Router();

  // BEGIN WORKFLOW AREA route-registrations FOR express/add-handler
  router.get(
    "/admin/support/tickets",
    ...createOperationScopedMiddleware(
      listSupportTicketsAdminOperationJsonSpec,
    ),
    listSupportTicketsAdminHandler,
  );
  router.get(
    "/admin/support/tickets/:id",
    ...createOperationScopedMiddleware(
      getSupportTicketAdminOperationJsonSpec,
    ),
    getSupportTicketAdminHandler,
  );
  router.patch(
    "/admin/support/tickets/:id",
    ...createOperationScopedMiddleware(
      updateSupportTicketAdminOperationJsonSpec,
    ),
    updateSupportTicketAdminHandler,
  );
  router.post(
    "/admin/support/tickets/:id/messages",
    ...createOperationScopedMiddleware(
      replySupportTicketAdminOperationJsonSpec,
    ),
    replySupportTicketAdminHandler,
  );
  router.post(
    "/admin/support/tickets/:id/notes",
    ...createOperationScopedMiddleware(
      addSupportNoteAdminOperationJsonSpec,
    ),
    addSupportNoteAdminHandler,
  );
  router.post(
    "/admin/support/tickets/:id/drafts/:draftId/discard",
    ...createOperationScopedMiddleware(
      discardSupportDraftAdminOperationJsonSpec,
    ),
    discardSupportDraftAdminHandler,
  );
  router.get(
    "/admin/support/tickets/:id/attachments/:attachmentId",
    ...createOperationScopedMiddleware(
      getAttachmentAdminSupportOperationJsonSpec,
    ),
    getSupportAttachmentAdminHandler,
  );
  router.put(
    "/admin/support/tickets/:id/attachments/:attachmentId/agent-access",
    ...createOperationScopedMiddleware(
      setAttachmentAgentAccessAdminSupportOperationJsonSpec,
    ),
    setSupportAttachmentAgentAccessAdminHandler,
  );
  // END WORKFLOW AREA

  return router;
}
