import { createHandler } from "@saflib/express";
import createError from "http-errors";
import { opsServiceStorage } from "../../context.ts";

/**
 * An attachment's bytes, only once a site admin approved it for agents. Sent
 * as a download under a fixed name: the user's file name is untrusted.
 */
export const getOpsSupportAttachmentHandler = createHandler(async function (req, res) {
  const { support } = opsServiceStorage.getStore()!;
  if (!support) throw createError(404, "This product has no support tickets");
  const file = await support.getAttachment(req.params.id as string, req.params.attachmentId as string);
  if (!file) throw createError(404, "No such attachment on the ticket");
  if (!file.approved) throw createError(403, "No site admin has approved this file for agents");
  res
    .status(200)
    .set({
      "Content-Type": file.contentType,
      "Content-Disposition": `attachment; filename="attachment"`,
      "X-Content-Type-Options": "nosniff",
    })
    .send(file.data);
});
