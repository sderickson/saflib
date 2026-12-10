import { createHandler } from "@saflib/express";
import createError from "http-errors";
import type { ResponseBody } from "@saflib/support-spec/operations/discardSupportDraftAdmin";
import { SupportDraftNotFoundError } from "@saflib/support-db";
import { discardDraft } from "@saflib/support-db/queries/support-draft/discard-draft";
import { supportServiceStorage } from "../../context.ts";
import { draftToResponse } from "./_helpers.ts";

/** Discard a pending draft. */
export const discardSupportDraftAdminHandler = createHandler(async (req, res) => {
  const { dbKey } = supportServiceStorage.getStore()!;
  const { result, error } = await discardDraft(dbKey, req.params.id as string, req.params.draftId as string);
  if (error) {
    switch (true) {
      case error instanceof SupportDraftNotFoundError:
        throw createError(404);
      default:
        throw error satisfies never;
    }
  }
  const response: ResponseBody["discardSupportDraftAdmin"][200] = { draft: draftToResponse(result) };
  res.status(200).json(response);
});
