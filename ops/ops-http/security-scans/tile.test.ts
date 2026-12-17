import { describe, expect, it } from "vitest";
import { summarizeSecurityScans } from "./tile.ts";

const now = new Date("2026-11-29T12:00:00Z");
const scan = (kind: "trivy" | "canary" | "nmap", status: "pass" | "warn" | "fail", daysAgo: number, target = "app") => ({
  kind,
  target,
  status,
  ran_at: new Date(now.getTime() - daysAgo * 86_400_000),
});

describe("summarizeSecurityScans", () => {
  it("is ok when every scan passed within its cadence", () => {
    expect(summarizeSecurityScans([scan("trivy", "pass", 6), scan("canary", "pass", 1)], now)).toEqual({
      value: "All pass",
      detail: "2 scans reporting",
      tone: "ok",
    });
  });

  it("stays green when scans only warned, counting them", () => {
    expect(summarizeSecurityScans([scan("trivy", "warn", 1), scan("nmap", "pass", 1, "vm-1")], now)).toEqual({
      value: "All pass",
      detail: "2 scans reporting · 1 with warnings",
      tone: "ok",
    });
  });

  it("is bad when a scan failed or went quiet past its kind's grace", () => {
    expect(summarizeSecurityScans([scan("trivy", "fail", 1)], now)).toMatchObject({ tone: "bad", value: "1 scan failed" });
    // The weekly scans get 8 days; the daily canary 2.
    expect(summarizeSecurityScans([scan("trivy", "pass", 7)], now).tone).toBe("ok");
    expect(summarizeSecurityScans([scan("canary", "pass", 3, "prod")], now)).toEqual({
      value: "1 scan stopped reporting",
      detail: "canary prod stale",
      tone: "bad",
    });
  });
});

describe("securityScansTile", () => {
  it("warns when nothing has reported, in any environment", async () => {
    const { opsDb } = await import("@saflib/ops-db");
    const { securityScansTile } = await import("./tile.ts");
    expect(process.env.DEPLOYMENT_NAME).not.toBe("production");
    expect(await securityScansTile(opsDb.connect()).tiles({ since: now })).toMatchObject({
      key: "security-scans",
      value: "None reported",
      tone: "warn",
    });
  });
});
