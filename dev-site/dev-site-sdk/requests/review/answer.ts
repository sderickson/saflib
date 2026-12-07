import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { DevSiteRequestBody, DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createDevSiteClient } from "#internal/client.ts";

/**
 * Save (or, with neither choice nor text, clear) the reviewer's answer to a
 * question in the narrative, then refresh the narrative.
 */
export function usePutReviewAnswer(subdomain: string) {
  const client = createDevSiteClient(subdomain);
  const queryClient = useQueryClient();
  return useMutation<DevSiteResponseBody["putReviewAnswer"][200], TanstackError, DevSiteRequestBody["putReviewAnswer"]>({
    mutationFn: (body) => handleClientMethod(client.PUT("/api/review/answers", { body })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["dev-site", "review-narrative"] }),
  });
}
