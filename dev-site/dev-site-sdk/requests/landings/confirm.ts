import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { DevSiteRequestBody, DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError } from "@saflib/sdk";
import { ask } from "#internal/ask.ts";
import { createDevSiteClient } from "#internal/client.ts";

/** Let a landing do the step it waits with, which may have the developer's SSH agent ask for their key. */
export function useConfirmLanding(subdomain: string) {
  const client = createDevSiteClient(subdomain);
  const queryClient = useQueryClient();
  return useMutation<DevSiteResponseBody["confirmLanding"][200], TanstackError, DevSiteRequestBody["confirmLanding"]>({
    mutationFn: (body) => ask(client.PUT("/api/landings/confirm", { body })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["dev-site", "landings"] }),
  });
}
