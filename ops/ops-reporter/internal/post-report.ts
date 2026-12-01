import type { OpsResponseBody } from "@saflib/ops-spec";
import type { ScanReport } from "./findings.ts";

/** Where and how to send a report. */
export interface PostReportOptions {
  /** The product's API origin, e.g. `https://api.example.com` (`SAF_OPS_URL`). */
  url: string;
  /** An ops token with `ops:report` (`SAF_OPS_TOKEN`). */
  token: string;
  /** Defaults to the global `fetch`. */
  fetch?: typeof fetch;
}

/** The stored report the API returns. */
export type PostedScan = OpsResponseBody["reportOpsSecurityScan"][200]["scan"];

/**
 * Posts one report to `POST /ops/security-scans`. Throws with the API's
 * message when it's refused, so a runner's step fails visibly.
 */
export async function postReport(report: ScanReport, options: PostReportOptions): Promise<PostedScan> {
  const doFetch = options.fetch ?? globalThis.fetch;
  const endpoint = new URL("/ops/security-scans", options.url).toString();
  const res = await doFetch(endpoint, {
    method: "POST",
    headers: { authorization: `Bearer ${options.token}`, "content-type": "application/json" },
    body: JSON.stringify(report),
  });
  const text = await res.text();
  if (!res.ok) {
    let message = text;
    try {
      message = (JSON.parse(text) as { message?: string }).message ?? text;
    } catch {
      // not JSON; keep the raw body
    }
    throw new Error(`POST ${endpoint} failed: ${res.status} ${message}`.trim());
  }
  return (JSON.parse(text) as OpsResponseBody["reportOpsSecurityScan"][200]).scan;
}
