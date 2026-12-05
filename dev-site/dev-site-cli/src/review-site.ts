/**
 * Talking to a dev site from the `saf-dev-site review` commands: where it
 * is, a JSON request, the review as `publish` and `land` use it, and the
 * options most commands share.
 */
import type { Command } from "commander";
import type { PublishNarrative, ReviewSite } from "./review-publish.ts";

/** The dev site to talk to: `--url`, else `DEV_SITE_URL`, else the default local port. */
export function siteUrl(options: { url?: string }): string {
  return (options.url ?? process.env.DEV_SITE_URL ?? "http://localhost:3099").replace(/\/+$/, "");
}

/** A JSON request to the dev site; throws with its message when it fails or can't be reached. */
export async function call(url: string, init?: RequestInit): Promise<Record<string, unknown>> {
  let res: Response;
  try {
    res = await fetch(url, { ...init, headers: { "content-type": "application/json", "x-requested-with": "XMLHttpRequest", ...init?.headers } });
  } catch {
    throw new Error(
      `Couldn't reach a dev site at ${new URL(url).origin}. Is it running? Point at another with --url (or DEV_SITE_URL), e.g. --url http://localhost:3199.`,
    );
  }
  const body = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    const reason = typeof body.message === "string" ? body.message : typeof body.error === "string" ? body.error : "";
    throw new Error(`${res.status} from ${url}${reason ? `: ${reason}` : ""}`);
  }
  return body;
}

/** A dev site as `review publish` uses it. */
export function reviewSite(url: string, repo?: string): ReviewSite {
  const r: Record<string, string> = repo ? { repo } : {};
  return {
    getNarrative: async () => (await call(`${url}/api/review/narrative?${new URLSearchParams(r)}`)).narrative as PublishNarrative | null,
    putNarrative: async (markdown, head) => {
      await call(`${url}/api/review/narrative`, { method: "PUT", body: JSON.stringify({ markdown, head, ...r }) });
    },
    getExport: async (head) => (await call(`${url}/api/review/export?${new URLSearchParams({ head, ...r })}`)).markdown as string,
  };
}

/** The options most review commands take: which dev site, refs and repository. */
export function reviewOptions(cmd: Command): Command {
  return cmd
    .option("--url <url>", "Dev site URL (default $DEV_SITE_URL or http://localhost:3099)")
    .option("--base <ref>", "Base ref (default: the site's main ref)")
    .option("--head <ref>", "Head ref (default: HEAD)")
    .option("--repo <path>", "A submodule's path (e.g. saflib): its review, from this repository's dev site");
}

/** `--submodule` values as review sites: a bare path is reviewed on `url` (this repository's dev site); `path=url` on its own. */
export function submoduleSites(specs: string[], url: string): Record<string, ReviewSite> {
  const sites: Record<string, ReviewSite> = {};
  for (const spec of specs) {
    const at = spec.indexOf("=");
    if (at < 0) sites[spec] = reviewSite(url, spec);
    else sites[spec.slice(0, at)] = reviewSite(spec.slice(at + 1).replace(/\/+$/, ""));
  }
  return sites;
}
