import { useMutation } from "@tanstack/vue-query";
import type { AnalyticsRequestBody } from "@saflib/analytics-spec";
import { handleClientMethod, TanstackError } from "@saflib/sdk";
import { getClient } from "#internal/client.ts";

/** Send a browser product event to the product's API (`POST /product-events`). */
export async function recordProductEvent(body: AnalyticsRequestBody["recordProductEvent"]): Promise<void> {
  await handleClientMethod(getClient().POST("/product-events", { body }));
}

/** {@link recordProductEvent} as a mutation. */
export function useRecordProductEvent() {
  return useMutation<void, TanstackError, AnalyticsRequestBody["recordProductEvent"]>({
    mutationFn: (body) => recordProductEvent(body),
  });
}
