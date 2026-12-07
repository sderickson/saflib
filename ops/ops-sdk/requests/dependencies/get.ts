import { useQuery } from "@tanstack/vue-query";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";

/** The latest dependency check (advisories, outdated direct dependencies). */
export function useOpsDependencies() {
  const client = getClient();
  return useQuery<OpsResponseBody["getOpsDependencies"][200], TanstackError>({
    queryKey: ["ops", "dependencies"],
    queryFn: () => handleClientMethod(client.GET("/ops/dependencies", {})),
  });
}
