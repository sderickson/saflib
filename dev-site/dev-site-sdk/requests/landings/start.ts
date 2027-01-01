import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { DevSiteRequestBody, DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError } from "@saflib/sdk";
import { ask } from "#internal/ask.ts";
import { createDevSiteClient } from "#internal/client.ts";

/** Start landing an approved branch; {@link useLandings} says how it goes. */
export function useStartLanding(subdomain: string) {
  const client = createDevSiteClient(subdomain);
  const queryClient = useQueryClient();
  return useMutation<DevSiteResponseBody["startLanding"][200], TanstackError, DevSiteRequestBody["startLanding"]>({
    mutationFn: (body) => ask(client.POST("/api/landings", { body })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["dev-site", "landings"] }),
  });
}
