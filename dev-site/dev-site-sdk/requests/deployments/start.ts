import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { DevSiteRequestBody, DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError } from "@saflib/sdk";
import { ask } from "#internal/ask.ts";
import { createDevSiteClient } from "#internal/client.ts";

/** Compare a branch, or the main one, with production; {@link useDeployments} has the plan once there is one. */
export function useStartDeployment(subdomain: string) {
  const client = createDevSiteClient(subdomain);
  const queryClient = useQueryClient();
  return useMutation<DevSiteResponseBody["startDeployment"][200], TanstackError, DevSiteRequestBody["startDeployment"]>({
    mutationFn: (body) => ask(client.POST("/api/deployments", { body })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["dev-site", "deployments"] }),
    // Refused, perhaps, as the branch has moved on: show what's new.
    onError: () => Promise.all(["review", "review-narrative"].map((name) => queryClient.invalidateQueries({ queryKey: ["dev-site", name] }))),
  });
}
