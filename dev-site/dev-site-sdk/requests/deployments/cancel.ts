import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { DevSiteRequestBody, DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError } from "@saflib/sdk";
import { ask } from "#internal/ask.ts";
import { createDevSiteClient } from "#internal/client.ts";

/** Call off a deploy that hasn't been confirmed. */
export function useCancelDeployment(subdomain: string) {
  const client = createDevSiteClient(subdomain);
  const queryClient = useQueryClient();
  return useMutation<DevSiteResponseBody["cancelDeployment"][200], TanstackError, DevSiteRequestBody["cancelDeployment"]>({
    mutationFn: (body) => ask(client.PUT("/api/deployments/cancel", { body })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["dev-site", "deployments"] }),
  });
}
