import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { DevSiteRequestBody, DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createDevSiteClient } from "#internal/client.ts";

/**
 * Approve the branch to land at the head the reviewer saw (or withdraw the
 * approval), then refresh the narrative. A 409 means the branch moved on
 * since the page loaded: reload and review what's new.
 */
export function usePutReviewApproval(subdomain: string) {
  const client = createDevSiteClient(subdomain);
  const queryClient = useQueryClient();
  return useMutation<DevSiteResponseBody["putReviewApproval"][200], TanstackError, DevSiteRequestBody["putReviewApproval"]>({
    mutationFn: (body) => handleClientMethod(client.PUT("/api/review/approval", { body })),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["dev-site", "review-narrative"] }),
  });
}
