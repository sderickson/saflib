import { useQuery } from "@tanstack/vue-query";
import type { DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError } from "@saflib/sdk";
import { ask } from "#internal/ask.ts";
import { createDevSiteClient } from "#internal/client.ts";

/** Every agent job, newest first, and what a job can work on. Kept current while the page is visible. */
export function useAgentJobs(subdomain: string) {
  const client = createDevSiteClient(subdomain);
  return useQuery<DevSiteResponseBody["listAgentJobs"][200], TanstackError>({
    queryKey: ["dev-site", "agent-jobs"],
    queryFn: () => ask(client.GET("/api/agent-jobs")),
    refetchInterval: 3000,
  });
}
