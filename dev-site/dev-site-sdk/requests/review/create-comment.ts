import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { DevSiteRequestBody, DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createDevSiteClient } from "#internal/client.ts";

/** Comment on a bundle of the narrative, then refresh the narrative. */
export function useCreateReviewComment(subdomain: string) {
  const client = createDevSiteClient(subdomain);
  const queryClient = useQueryClient();
  return useMutation<DevSiteResponseBody["createReviewComment"][200], TanstackError, DevSiteRequestBody["createReviewComment"]>({
    mutationFn: (body) => handleClientMethod(client.POST("/api/review/comments", { body })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["dev-site", "review-narrative"] }),
  });
}
