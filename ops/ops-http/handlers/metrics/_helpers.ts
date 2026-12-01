import type { OpsMetricsResult } from "@saflib/ops-spec";
import createError from "http-errors";
import { opsServiceStorage } from "../../context.ts";
import { enforceSeriesCap, type OpsMetricsConfig } from "../../metrics/prometheus.ts";

export function metricsConfig(): OpsMetricsConfig {
  const { metrics } = opsServiceStorage.getStore()!;
  if (!metrics) throw createError(404, "Metrics are not enabled for this product");
  return metrics;
}

export interface PromQueryData {
  resultType: OpsMetricsResult["result_type"];
  result: unknown;
}

export function mapQueryData(data: unknown): OpsMetricsResult {
  const { resultType, result } = data as PromQueryData;
  // Scalars and strings come back as a bare [time, value] pair.
  const rows = Array.isArray(result) && (resultType === "vector" || resultType === "matrix")
    ? (result as OpsMetricsResult["result"])
    : [{ value: result as unknown[] }];
  if (resultType === "vector" || resultType === "matrix") enforceSeriesCap(rows.length);
  return { result_type: resultType, result: rows };
}

/** `match` values as given: selectors contain commas, so no splitting. */
export function matchList(value: unknown): string[] {
  const items = Array.isArray(value) ? value : value === undefined ? [] : [value];
  return items.map(String).filter((s) => s.trim() !== "");
}
