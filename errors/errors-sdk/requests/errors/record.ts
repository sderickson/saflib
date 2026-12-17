import { useMutation } from "@tanstack/vue-query";
import type { ErrorsRequestBody } from "@saflib/errors-spec";
import { handleClientMethod, TanstackError } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";

/** Record a browser error in development (`POST /errors/record`). */
export async function recordReportedError(body: ErrorsRequestBody["recordReportedError"]): Promise<void> {
  await handleClientMethod(getClient().POST("/errors/record", { body }));
}

/** {@link recordReportedError} as a mutation. */
export function useRecordReportedError() {
  return useMutation<void, TanstackError, ErrorsRequestBody["recordReportedError"]>({
    mutationFn: (body) => recordReportedError(body),
  });
}
