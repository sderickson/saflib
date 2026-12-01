import { createHandler } from "@saflib/express";
import { svgToPng } from "../../graphs/render-png.ts";
import { IMMUTABLE, renderSignedGraph } from "./_helpers.ts";

export const getOpsGraphPngHandler = createHandler(async function (req, res) {
  const svg = await renderSignedGraph(req.query, req.ip ?? "unknown");
  res.status(200).set("Content-Type", "image/png").set("Cache-Control", IMMUTABLE).send(svgToPng(svg));
});
