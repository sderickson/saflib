import { describe, it, expect } from "vitest";
import { MAX_FINDINGS, clip, summarize, toParsedScan, type ScanFinding } from "./findings.ts";

const f = (severity: ScanFinding["severity"], title: string = severity): ScanFinding => ({ severity, title });

describe("summarize", () => {
  it("counts findings by severity", () => {
    expect(summarize([f("high"), f("high"), f("info")])).toEqual({ critical: 0, high: 2, medium: 0, low: 0, info: 1 });
  });
});

describe("toParsedScan", () => {
  it("orders findings worst first, keeping order within a severity", () => {
    const scan = toParsedScan("warn", [f("low", "a"), f("critical"), f("low", "b"), f("medium")]);
    expect(scan.findings.map((x) => x.title)).toEqual(["critical", "medium", "a", "b"]);
  });

  it("caps the findings but counts them all", () => {
    const many = [...Array.from({ length: MAX_FINDINGS + 5 }, () => f("low")), f("critical")];
    const scan = toParsedScan("fail", many);
    expect(scan.findings).toHaveLength(MAX_FINDINGS);
    expect(scan.findings[0]!.severity).toBe("critical");
    expect(scan.summary).toMatchObject({ critical: 1, low: MAX_FINDINGS + 5 });
  });
});

describe("clip", () => {
  it("shortens long strings to the limit", () => {
    expect(clip("abcdef", 4)).toBe("abc…");
    expect(clip("abc", 4)).toBe("abc");
  });
});
