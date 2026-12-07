import { useMutation, useQueryClient } from "@tanstack/vue-query";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";

/** Delete what diagnostic runs left behind (their issues, alerts and log lines), then refresh every ops query. */
export function useClearOpsDiagnostics() {
  const client = getClient();
  const queryClient = useQueryClient();
  return useMutation<OpsResponseBody["clearOpsDiagnostics"][200], TanstackError>({
    mutationFn: () => handleClientMethod(client.POST("/ops/diagnostics/clear", { body: {} })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["ops"] }),
  });
}
