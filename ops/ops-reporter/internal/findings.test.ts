import { describe, it, expect } from "vitest";
import { MAX_FINDINGS, clip, statusOf, summarize, toParsedScan, type ScanFinding } from "./findings.ts";

const f = (severity: ScanFinding["severity"], title: string = severity, effect?: ScanFinding["effect"]): ScanFinding => ({
  severity,
  title,
  ...(effect ? { effect } : {}),
});

describe("summarize", () => {
  it("counts findings by severity", () => {
    expect(summarize([f("high"), f("high"), f("info")])).toEqual({ critical: 0, high: 2, medium: 0, low: 0, info: 1 });
  });
});

describe("toParsedScan", () => {
  it("orders findings by effect, then worst first, keeping order within a severity", () => {
    const scan = toParsedScan([f("low", "a"), f("critical"), f("low", "b"), f("medium"), f("low", "warns", "warn"), f("medium", "fails", "fail")]);
    expect(scan.findings.map((x) => x.title)).toEqual(["fails", "warns", "critical", "medium", "a", "b"]);
    expect(scan.status).toBe("fail");
  });

  it("caps the findings but counts them all, keeping the ones with effects", () => {
    const many = [...Array.from({ length: MAX_FINDINGS + 5 }, () => f("low")), f("critical"), f("info", "warns", "warn")];
    const scan = toParsedScan(many);
    expect(scan.findings).toHaveLength(MAX_FINDINGS);
    expect(scan.findings.slice(0, 2).map((x) => x.title)).toEqual(["warns", "critical"]);
    expect(scan.summary).toMatchObject({ critical: 1, low: MAX_FINDINGS + 5 });
  });
});

describe("statusOf", () => {
  it("is the worst effect, or pass", () => {
    expect(statusOf([{ effect: "warn" }, { effect: "fail" }])).toBe("fail");
    expect(statusOf([{}, { effect: "warn" }])).toBe("warn");
    expect(statusOf([{}])).toBe("pass");
  });
});

describe("clip", () => {
  it("shortens long strings to the limit", () => {
    expect(clip("abcdef", 4)).toBe("abc…");
    expect(clip("abc", 4)).toBe("abc");
  });
});
