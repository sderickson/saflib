import { useQuery } from "@tanstack/vue-query";
import type { DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError } from "@saflib/sdk";
import { ask } from "#internal/ask.ts";
import { createDevSiteClient } from "#internal/client.ts";

/** Each repository's latest deploy, followed closely while one is going on. */
export function useDeployments(subdomain: string) {
  const client = createDevSiteClient(subdomain);
  return useQuery<DevSiteResponseBody["listDeployments"][200], TanstackError>({
    queryKey: ["dev-site", "deployments"],
    queryFn: () => ask(client.GET("/api/deployments")),
    refetchInterval: (query) => (query.state.data?.deployments.some(({ status }) => status === "checking" || status === "deploying") ? 2000 : 15_000),
  });
}
