import { createHandler } from "@saflib/express";
import { IMMUTABLE, renderSignedGraph } from "./_helpers.ts";

export const getOpsGraphSvgHandler = createHandler(async function (req, res) {
  const svg = await renderSignedGraph(req.query, req.ip ?? "unknown");
  res
    .status(200)
    .set("Content-Type", "image/svg+xml; charset=utf-8")
    .set("Cache-Control", IMMUTABLE)
    // The SVG is ours, but keep it inert if opened directly.
    .set("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'")
    .send(svg);
});
