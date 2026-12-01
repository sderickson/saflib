import client from "@prometheus-io/client";
import { assertDevelopmentObservabilityAvailable } from "@saflib/env";
import { createHandler } from "@saflib/express";
import type { MetricsResponseBody } from "@saflib/node-metrics-spec";
import { parsePromText } from "../../lib/parsePromText.ts";

export interface GetMetricsSnapshotOptions {
  /** Override for tests; defaults to the global @prometheus-io/client registry. */
  collectMetrics?: () => Promise<string>;
}

export function createGetMetricsSnapshotHandler(
  options: GetMetricsSnapshotOptions = {},
) {
  const collectMetrics =
    options.collectMetrics ??
    (() => Promise.resolve(client.register.metrics()));

  return createHandler(async (_req, res) => {
    assertDevelopmentObservabilityAvailable("Metrics snapshot");
    const text = await collectMetrics();
    const metrics = parsePromText(text);
    res
      .status(200)
      .json({ metrics } satisfies MetricsResponseBody["getMetricsSnapshot"][200]);
  });
}
