import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { DevSiteRequestBody, DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createDevSiteClient } from "#internal/client.ts";

/** Deploy what was checked. There is no stopping it after this. */
export function useConfirmDeployment(subdomain: string) {
  const client = createDevSiteClient(subdomain);
  const queryClient = useQueryClient();
  return useMutation<DevSiteResponseBody["confirmDeployment"][200], TanstackError, DevSiteRequestBody["confirmDeployment"]>({
    mutationFn: (body) => handleClientMethod(client.PUT("/api/deployments/confirm", { body })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["dev-site", "deployments"] }),
  });
}
