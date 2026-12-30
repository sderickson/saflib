import { useQuery } from "@tanstack/vue-query";
import type { DevSiteResponseBody } from "@saflib/dev-site-spec";
import { TanstackError, handleClientMethod } from "@saflib/sdk";
import { createDevSiteClient } from "#internal/client.ts";

/** Often enough to notice trouble, seldom enough not to fill the products' audit logs. */
const POLL_MS = 5 * 60_000;

/** Every product's ops status, worst first. Asks again every five minutes while the page is visible. */
export function useOpsProducts(subdomain: string) {
  const client = createDevSiteClient(subdomain);
  return useQuery<DevSiteResponseBody["listOpsProducts"][200], TanstackError>({
    queryKey: ["dev-site", "ops-products"],
    queryFn: () => handleClientMethod(client.GET("/api/ops/products")),
    refetchInterval: POLL_MS,
  });
}
