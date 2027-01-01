import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { DevSiteRequestBody, DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError } from "@saflib/sdk";
import { ask } from "#internal/ask.ts";
import { createDevSiteClient } from "#internal/client.ts";

/** Stop landing a branch. It's still `running` until it gets to a point where it can. */
export function useCancelLanding(subdomain: string) {
  const client = createDevSiteClient(subdomain);
  const queryClient = useQueryClient();
  return useMutation<DevSiteResponseBody["cancelLanding"][200], TanstackError, DevSiteRequestBody["cancelLanding"]>({
    mutationFn: (body) => ask(client.PUT("/api/landings/cancel", { body })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["dev-site", "landings"] }),
  });
}
