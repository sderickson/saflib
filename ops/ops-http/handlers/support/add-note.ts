import { createHandler } from "@saflib/express";
import type { OpsRequestBody, OpsResponseBody } from "@saflib/ops-spec";
import createError from "http-errors";
import { opsServiceStorage } from "../../context.ts";
import { supportAuthor } from "./_helpers.ts";

/** Post a staff-only note, under the token's name. */
export const addOpsSupportNoteHandler = createHandler(async function (req, res) {
  const { support } = opsServiceStorage.getStore()!;
  if (!support) throw createError(404, "This product has no support tickets");
  const body: OpsRequestBody["addOpsSupportNote"] = req.body;
  const note = await support.addNote(req.params.id as string, body.body, supportAuthor(res));
  if (!note) throw createError(404, "No such ticket");
  const response: OpsResponseBody["addOpsSupportNote"][201] = { note };
  res.status(201).json(response);
});
