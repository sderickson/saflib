import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { parseZap, parseZapRules } from "./zap.ts";

const fixture = (name: string) => readFileSync(path.join(import.meta.dirname, "fixtures", name), "utf-8");
const report = fixture("zap.json");
const rules = fixture("zap-rules.tsv");

/** A one-alert report at the given risk (3 high … 0 info). */
const alert = (riskcode: string, pluginid = "10038") =>
  JSON.stringify({ site: [{ "@name": "https://app.example.com", alerts: [{ pluginid, name: "CSP Header Not Set", riskcode, count: "1", instances: [{ uri: "https://app.example.com/" }] }] }] });

describe("parseZap", () => {
  it("applies the rules file, which ZAP's JSON report doesn't, and warns on low-risk alerts", () => {
    const scan = parseZap(report, { rules });
    expect(scan.status).toBe("warn");
    expect(scan.findings.map((f) => f.rule)).toEqual(["90004", "10021"]);
    expect(scan.findings[0]).toMatchObject({
      severity: "low",
      title: "Cross-Origin-Resource-Policy Header Missing or Invalid",
      location: "http://target.test/ (and 2 more)",
    });
    // HTML in ZAP's descriptions comes out as text.
    expect(scan.findings[1]!.detail).toMatch(/^The Anti-MIME-Sniffing header/);
    expect(scan.findings[1]!.detail).not.toContain("<p>");
  });

  it("keeps an ignored alert when there's no rules file", () => {
    expect(parseZap(report).summary).toEqual({ critical: 0, high: 0, medium: 0, low: 2, info: 1 });
  });

  it("fails on high and medium risk, and passes on informational alerts", () => {
    expect(parseZap(alert("3")).status).toBe("fail");
    expect(parseZap(alert("2")).status).toBe("fail");
    expect(parseZap(alert("0")).status).toBe("pass");
  });

  it("lets the rules file cap an alert at WARN or INFO, or fail on one", () => {
    expect(parseZap(alert("2"), { rules: "10038\tWARN\t(CSP comes later)" }).status).toBe("warn");
    const info = parseZap(alert("2"), { rules: "10038\tINFO\t(noted)" });
    expect([info.status, info.findings[0]!.severity]).toEqual(["pass", "info"]);
    expect(parseZap(alert("1"), { rules: "10038\tFAIL\t(must be set)" }).status).toBe("fail");
  });

  it("drops alerts seen only on out-of-scope URLs, as ZAP does", () => {
    const two = JSON.stringify({
      site: [
        {
          alerts: [
            { pluginid: "10021", name: "X-Content-Type-Options Header Missing", riskcode: "1", count: "2", instances: [{ uri: "https://acme.test/cdn-cgi/l/email" }, { uri: "https://acme.test/" }] },
            { pluginid: "10038", name: "CSP Header Not Set", riskcode: "2", count: "1", instances: [{ uri: "https://acme.test/cdn-cgi/x" }] },
          ],
        },
      ],
    });
    const scan = parseZap(two, { rules: "*\tOUTOFSCOPE\t.*/cdn-cgi/.*\n" });
    expect(scan.status).toBe("warn");
    expect(scan.findings).toEqual([expect.objectContaining({ rule: "10021", location: "https://acme.test/" })]);
    // Scoped to one rule, the others still report there; anchored like ZAP's.
    expect(parseZap(two, { rules: "10021\tOUTOFSCOPE\t.*/cdn-cgi/.*\n" }).findings.map((f) => f.rule)).toEqual(["10038", "10021"]);
    expect(parseZap(two, { rules: "*\tOUTOFSCOPE\t/cdn-cgi/.*\n" }).findings).toHaveLength(2);
  });

  it("reads rules lines, skipping comments and other actions", () => {
    expect([...parseZapRules("# header\n10049\tIGNORE\t(x)\n\n10010\tOUTOFSCOPE\t.*\\.js\n10021\tFAIL\n")]).toEqual([
      ["10049", "IGNORE"],
      ["10021", "FAIL"],
    ]);
  });

  it("rejects something that isn't a ZAP report", () => {
    expect(() => parseZap("{}")).toThrow(/ZAP/);
  });
});
