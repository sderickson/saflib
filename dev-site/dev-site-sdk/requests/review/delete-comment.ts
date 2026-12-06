import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createDevSiteClient, repoParam } from "#internal/client.ts";

/** Delete one of the reviewer's comments, then refresh the narrative. */
export function useDeleteReviewComment(subdomain: string) {
  const client = createDevSiteClient(subdomain);
  const queryClient = useQueryClient();
  return useMutation<
    DevSiteResponseBody["deleteReviewComment"][200],
    TanstackError,
    { id: string; head?: string; repo?: string | null }
  >({
    mutationFn: ({ id, head, repo }) =>
      handleClientMethod(
        client.DELETE("/api/review/comments/{id}", { params: { path: { id }, query: { ...(head ? { head } : {}), ...repoParam(repo) } } }),
      ),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["dev-site", "review-narrative"] }),
  });
}
