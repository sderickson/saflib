import { createHandler } from "@saflib/express";
import type { OpsResponseBody } from "@saflib/ops-spec";
import { probes } from "./_helpers.ts";

export const listOpsDiagnosticsHandler = createHandler(async (_req, res) => {
  const list = await Promise.all(
    probes().map(async (p) => ({
      id: p.id,
      side: p.side,
      label: p.label,
      what: p.what,
      destination: p.destination,
      link: p.link,
      skip_reason: (await p.skipReason?.()) ?? null,
    })),
  );
  res.status(200).json({ probes: list } satisfies OpsResponseBody["listOpsDiagnostics"][200]);
});
