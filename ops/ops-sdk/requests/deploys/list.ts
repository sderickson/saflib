import { useQuery } from "@tanstack/vue-query";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";

/** Deploy history: new builds, newest first. */
export function useOpsDeploys(limit = 20) {
  const client = getClient();
  return useQuery<OpsResponseBody["listOpsDeploys"][200], TanstackError>({
    queryKey: ["ops", "deploys", limit],
    queryFn: () => handleClientMethod(client.GET("/ops/deploys", { params: { query: { limit } } })),
  });
}
