import { handleClientMethod } from "@saflib/sdk";
import { createDevSiteClient, repoParam } from "#internal/client.ts";

/**
 * The branch review rendered as a PR description (what
 * `saf-dev-site review export` prints), fetched once when asked for.
 */
export function fetchReviewExport(subdomain: string, base: string, head: string, repo: string | null = null): Promise<string> {
  const client = createDevSiteClient(subdomain);
  return handleClientMethod(client.GET("/api/review/export", { params: { query: { base: base || undefined, head, ...repoParam(repo) } } })).then(
    (b) => b.markdown,
  );
}
