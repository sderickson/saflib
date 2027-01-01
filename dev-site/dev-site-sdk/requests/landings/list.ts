import { useQuery } from "@tanstack/vue-query";
import type { DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError } from "@saflib/sdk";
import { ask } from "#internal/ask.ts";
import { createDevSiteClient } from "#internal/client.ts";

/** The branches being landed, followed closely while one is. */
export function useLandings(subdomain: string) {
  const client = createDevSiteClient(subdomain);
  return useQuery<DevSiteResponseBody["listLandings"][200], TanstackError>({
    queryKey: ["dev-site", "landings"],
    queryFn: () => ask(client.GET("/api/landings")),
    refetchInterval: (query) => (query.state.data?.landings.some(({ status }) => status === "running") ? 2000 : 15_000),
  });
}
