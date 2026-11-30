import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { parseNmap } from "./nmap.ts";

const fixture = readFileSync(path.join(import.meta.dirname, "fixtures/nmap.xml"), "utf-8");

describe("parseNmap", () => {
  it("fails on an open port outside the allowed list", () => {
    const scan = parseNmap(fixture, { allowedPorts: ["22", "80", "443"] });
    expect(scan.status).toBe("fail");
    expect(scan.findings[0]).toEqual({
      severity: "high",
      title: "Unexpected open port 5432/tcp (postgresql)",
      rule: "unexpected-open-port",
      location: "vm-1.example.com (203.0.113.10):5432/tcp",
      effect: "fail",
    });
    // Allowed open ports are recorded as info; closed ones aren't findings.
    expect(scan.summary).toEqual({ critical: 0, high: 1, medium: 0, low: 0, info: 3 });
  });

  it("passes when every open port is allowed, with or without a protocol", () => {
    expect(parseNmap(fixture, { allowedPorts: ["22/tcp", "80", "443", "5432/TCP"] }).status).toBe("pass");
  });

  it("treats a UDP port as different from the TCP one", () => {
    expect(parseNmap(fixture, { allowedPorts: ["22", "80", "443", "5432/udp"] }).status).toBe("fail");
  });

  it("warns when a host didn't respond", () => {
    const xml = `<nmaprun><host><status state="down"/><address addr="203.0.113.11" addrtype="ipv4"/></host></nmaprun>`;
    const scan = parseNmap(xml, { allowedPorts: ["22"] });
    expect(scan.status).toBe("warn");
    expect(scan.findings).toEqual([
      { severity: "medium", title: "203.0.113.11 didn't respond", rule: "host-down", location: "203.0.113.11", effect: "warn" },
    ]);
  });

  it("rejects something that isn't nmap XML", () => {
    expect(() => parseNmap("{}", { allowedPorts: [] })).toThrow(/nmap/);
  });
});
