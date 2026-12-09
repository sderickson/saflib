import { createHandler } from "@saflib/express";
import type { OpsRequestBody, OpsResponseBody } from "@saflib/ops-spec";
import createError from "http-errors";
import { opsServiceStorage } from "../../context.ts";
import { supportAuthor } from "./_helpers.ts";

/** Leave a drafted reply for a person to review and send. */
export const createOpsSupportDraftHandler = createHandler(async function (req, res) {
  const { support } = opsServiceStorage.getStore()!;
  if (!support) throw createError(404, "This product has no support tickets");
  const body: OpsRequestBody["createOpsSupportDraft"] = req.body;
  const draft = await support.addDraft(req.params.id as string, { body: body.body, notes: body.notes ?? null }, supportAuthor(res));
  if (!draft) throw createError(404, "No such ticket");
  const response: OpsResponseBody["createOpsSupportDraft"][201] = { draft };
  res.status(201).json(response);
});
