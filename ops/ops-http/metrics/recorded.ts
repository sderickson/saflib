import { promGet, type OpsMetricsConfig } from "./prometheus.ts";

/**
 * The request histogram's five-minute totals, recorded by the `saf-recording`
 * group in `saf-default.rules.yml` (every label but `instance`). Summing them
 * over a long window reads a fraction of what the raw series take: one sample
 * per 5 minutes, and none per instance or deploy.
 */
const RECORDED = {
  count: "saf:http_request_duration_seconds_count:increase5m",
  bucket: "saf:http_request_duration_seconds_bucket:increase5m",
} as const;
const RAW = {
  count: "http_request_duration_seconds_count",
  bucket: "http_request_duration_seconds_bucket",
} as const;
const RECORD_INTERVAL = 300;

/**
 * Windows shorter than this read the raw series: they're cheap, and the
 * recorded totals land up to 5 minutes late, which would show in a short one.
 */
const RECORDED_MIN_WINDOW_SECONDS = 3600;

/** Which series a window's queries read. */
export type RequestSeries = "recorded" | "raw";

/**
 * PromQL for how much the request histogram's `count` or `bucket` series grew
 * over `[window]` ending at the query time (minus `offset`), per series:
 * `increase(...)` on the raw series, or the recorded five-minute totals summed.
 * `matchers` go inside the braces (`path!="unspecified"`).
 */
export function requestIncrease(
  series: RequestSeries,
  metric: "count" | "bucket",
  window: string,
  { matchers = "", offset = "" }: { matchers?: string; offset?: string } = {},
): string {
  const sel = matchers ? `{${matchers}}` : "";
  const off = offset ? ` offset ${offset}` : "";
  return series === "recorded"
    ? `sum_over_time(${RECORDED[metric]}${sel}[${window}]${off})`
    : `increase(${RAW[metric]}${sel}[${window}]${off})`;
}

// Once the totals cover back to a time they keep covering it, so a yes is
// remembered for the process; a no is asked again after a while. Per
// Prometheus (proxy and app), since that's what was asked.
interface Coverage {
  coveredFrom?: number;
  notCovered: Map<number, number>;
}
const coverage = new Map<string, Coverage>();
const RECHECK_MS = 5 * 60_000;

/**
 * Whether the recorded totals cover `[start, end]` (Unix seconds), so queries
 * over it can read them. They start when the rules were loaded, so for the
 * first day (or week) after that the longer windows fall back to the raw
 * series. Short windows always read the raw series. Never throws: on a failed
 * check, the raw series.
 */
export async function requestSeriesFor(config: OpsMetricsConfig, start: number, end: number): Promise<RequestSeries> {
  const seconds = end - start;
  if (seconds < RECORDED_MIN_WINDOW_SECONDS) return "raw";
  const key = `${config.app} ${config.proxyUrl ?? ""}`;
  let known = coverage.get(key);
  if (!known) coverage.set(key, (known = { notCovered: new Map() }));
  const { notCovered } = known;
  if (known.coveredFrom !== undefined && start >= known.coveredFrom) return "recorded";
  const askedAt = notCovered.get(seconds);
  if (askedAt !== undefined && Date.now() - askedAt < RECHECK_MS) return "raw";
  try {
    // The longest-lived recorded series has a total for (nearly) every 5
    // minutes of the window when the rules have run that long.
    const data = (await promGet(
      config,
      "/api/v1/query",
      new URLSearchParams({ query: `max(count_over_time(${RECORDED.count}[${seconds}s]))`, time: String(end) }),
    )) as { result?: { value?: [number, string] }[] };
    const evaluations = Number(data.result?.[0]?.value?.[1] ?? 0);
    // One missed evaluation (a restart) is fine.
    if (evaluations >= Math.floor(seconds / RECORD_INTERVAL) - 1) {
      known.coveredFrom = Math.min(known.coveredFrom ?? start, start);
      notCovered.clear();
      return "recorded";
    }
  } catch {
    // Fall through: the raw series answer either way.
  }
  notCovered.set(seconds, Date.now());
  return "raw";
}
