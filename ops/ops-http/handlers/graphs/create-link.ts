import { createHandler } from "@saflib/express";
import { getOrCreateSigningKey } from "@saflib/ops-db";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { throwError } from "@saflib/utils";
import { opsServiceStorage } from "../../context.ts";
import { graphLinkQuery, signGraphParams, type GraphLinkParams } from "../../graphs/signing.ts";
import { validateRange } from "../../metrics/prometheus.ts";
import { defaultStep, metricsConfig } from "./_helpers.ts";

export const createOpsGraphLinkHandler = createHandler(async function (req, res) {
  metricsConfig();
  const { dbKey } = opsServiceStorage.getStore()!;
  const body = req.body as {
    query: string;
    start?: string;
    end?: string;
    step?: number;
    width?: number;
    height?: number;
    title?: string;
  };
  const end = Math.floor((body.end ? new Date(body.end) : new Date()).getTime() / 1000);
  const start = body.start ? Math.floor(new Date(body.start).getTime() / 1000) : end - 24 * 3600;
  const step = body.step ?? defaultStep(end - start);
  validateRange(start, end, step);
  const params: GraphLinkParams = {
    q: body.query,
    start,
    end,
    step,
    w: body.width ?? 720,
    h: body.height ?? 320,
    title: body.title ?? "",
  };
  const key = await throwError(getOrCreateSigningKey(dbKey));
  const query = graphLinkQuery(params, key.id, signGraphParams(params, key.id, key.secret));
  const base = `${req.protocol}://${req.get("host")}`;
  const response: OpsResponseBody["createOpsGraphLink"][200] = {
    graph_link: {
      svg_url: `${base}/ops/metrics/graph.svg?${query}`,
      png_url: `${base}/ops/metrics/graph.png?${query}`,
      start: new Date(start * 1000).toISOString(),
      end: new Date(end * 1000).toISOString(),
      step,
    },
  };
  res.status(200).json(response);
});
