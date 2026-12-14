import { createHandler } from "@saflib/express";
import createError from "http-errors";
import type {
  RequestBody,
  ResponseBody,
} from "@saflib/support-spec/operations/setSupportAttachmentAgentAccessAdmin";
import { SupportAttachmentNotFoundError } from "@saflib/support-db";
import { setAttachmentAgentAccess } from "@saflib/support-db/queries/support-attachment/set-agent-access";
import { supportServiceStorage } from "../../context.ts";
import { currentUserId } from "#internal/own-ticket.ts";
import { attachmentToAdminResponse } from "./_helpers.ts";

/** Approve or revoke agents' access to one attachment, recording the admin. */
export const setSupportAttachmentAgentAccessAdminHandler = createHandler(async (req, res) => {
  const { dbKey } = supportServiceStorage.getStore()!;
  const body: RequestBody["setSupportAttachmentAgentAccessAdmin"] = req.body;
  const { result, error } = await setAttachmentAgentAccess(dbKey, {
    ticketId: req.params.id as string,
    attachmentId: req.params.attachmentId as string,
    approvedBy: body.approved ? currentUserId() : null,
  });
  if (error) {
    switch (true) {
      case error instanceof SupportAttachmentNotFoundError:
        throw createError(404);
      default:
        throw error satisfies never;
    }
  }
  const response: ResponseBody["setSupportAttachmentAgentAccessAdmin"][200] = {
    attachment: attachmentToAdminResponse(result),
  };
  res.status(200).json(response);
});
