import { describe, it, expect } from "vitest";
import { postReport } from "./post-report.ts";
import type { ScanReport } from "./findings.ts";

const report: ScanReport = {
  kind: "trivy",
  target: "app",
  status: "pass",
  findings: [],
  summary: { critical: 0, high: 0, medium: 0, low: 0, info: 0 },
  ran_at: "2026-11-27T03:00:00Z",
};

function fakeFetch(status: number, body: unknown) {
  const calls: { url: string; init: RequestInit }[] = [];
  const fn = (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return new Response(typeof body === "string" ? body : JSON.stringify(body), { status });
  }) as unknown as typeof fetch;
  return { fn, calls };
}

describe("postReport", () => {
  it("posts the report with the token and returns the stored scan", async () => {
    const { fn, calls } = fakeFetch(200, { scan: { id: "s1", kind: "trivy" } });
    const scan = await postReport(report, { url: "https://api.example.com/", token: "safops_x", fetch: fn });
    expect(scan).toMatchObject({ id: "s1" });
    expect(calls[0]!.url).toBe("https://api.example.com/ops/security-scans");
    expect(calls[0]!.init.headers).toMatchObject({ authorization: "Bearer safops_x" });
    expect(JSON.parse(String(calls[0]!.init.body))).toEqual(report);
  });

  it("throws with the API's message when refused", async () => {
    const { fn } = fakeFetch(403, { message: "Ops token lacks scope: ops:report" });
    await expect(postReport(report, { url: "https://api.example.com", token: "t", fetch: fn })).rejects.toThrow(
      "403 Ops token lacks scope: ops:report",
    );
  });

  it("keeps a non-JSON error body as is", async () => {
    const { fn } = fakeFetch(502, "Bad Gateway");
    await expect(postReport(report, { url: "https://api.example.com", token: "t", fetch: fn })).rejects.toThrow("502 Bad Gateway");
  });
});
