import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { DevSiteRequestBody, DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError } from "@saflib/sdk";
import { ask } from "#internal/ask.ts";
import { createDevSiteClient } from "#internal/client.ts";

/** Clean up a branch that has landed, in the developer's checkout. */
export function useDeleteLandedBranch(subdomain: string) {
  const client = createDevSiteClient(subdomain);
  const queryClient = useQueryClient();
  return useMutation<DevSiteResponseBody["deleteLandedBranch"][200], TanstackError, DevSiteRequestBody["deleteLandedBranch"]>({
    mutationFn: (body) => ask(client.PUT("/api/landed-branches/delete", { body })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["dev-site", "agent-jobs"] }),
  });
}
