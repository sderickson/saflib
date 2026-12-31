import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { DevSiteRequestBody, DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createDevSiteClient } from "#internal/client.ts";

/** Compare a branch, or the main one, with production; {@link useDeployments} has the plan once there is one. */
export function useStartDeployment(subdomain: string) {
  const client = createDevSiteClient(subdomain);
  const queryClient = useQueryClient();
  return useMutation<DevSiteResponseBody["startDeployment"][200], TanstackError, DevSiteRequestBody["startDeployment"]>({
    mutationFn: (body) => handleClientMethod(client.POST("/api/deployments", { body })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["dev-site", "deployments"] }),
  });
}
