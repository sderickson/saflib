import { useQuery, useQueryClient } from "@tanstack/vue-query";
import type { AgentJob, DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError } from "@saflib/sdk";
import { ask } from "#internal/ask.ts";
import { createDevSiteClient } from "#internal/client.ts";

type Body = DevSiteResponseBody["getAgentJob"][200];

/**
 * A job and its whole conversation, following it as it happens: each
 * request only asks for what's new.
 */
export function useAgentJob(subdomain: string, job: Pick<AgentJob, "id" | "created_at">) {
  const client = createDevSiteClient(subdomain);
  const queryClient = useQueryClient();
  // With when it was made: a deleted job's id can be used again.
  const queryKey = ["dev-site", "agent-job", job.id, job.created_at];
  return useQuery<Body, TanstackError>({
    queryKey,
    queryFn: async () => {
      const known = queryClient.getQueryData<Body>(queryKey)?.events ?? [];
      const after = known.at(-1)?.n ?? 0;
      const latest = await ask(
        client.GET("/api/agent-jobs/{id}", { params: { path: { id: job.id }, query: { after } } }),
      );
      return { job: latest.job, events: [...known, ...latest.events], run_log: latest.run_log };
    },
    refetchInterval: (query) => (query.state.data?.job.status === "idle" ? 5000 : 1000),
  });
}
