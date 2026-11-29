import { describe, it, expect, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import type { AddressInfo } from "node:net";
import path from "node:path";
import { createToken, opsDb } from "@saflib/ops-db";
import { createApp } from "@saflib/ops-http";
import { throwError } from "@saflib/utils";
import { runReportScan } from "./report-scan.ts";

const fixtures = path.join(import.meta.dirname, "../../internal/fixtures");

describe("report-scan against the ops API", async () => {
  const dbKey = opsDb.connect();
  const server = createApp({ dbKey }).listen(0);
  afterAll(() => server.close());
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const { token: reportToken } = await throwError(createToken(dbKey, { name: "runner", scopes: ["ops:report"], createdBy: null }));
  const { token: readToken } = await throwError(createToken(dbKey, { name: "reader", scopes: ["ops:read"], createdBy: null }));

  it("posts parsed Trivy and nmap reports that the API accepts and serves back", async () => {
    const lines: string[] = [];
    const deps = (file: string) => ({
      env: { SAF_OPS_URL: url, SAF_OPS_TOKEN: reportToken },
      readFile: async () => readFileSync(path.join(fixtures, file), "utf-8"),
      out: (line: string) => lines.push(line),
    });
    await runReportScan({ kind: "trivy", target: "app", file: "trivy.json", imageDigest: "sha256:abc" }, deps("trivy.json"));
    await runReportScan({ kind: "nmap", target: "vm-1", file: "nmap.xml", allowedPorts: "22,80,443" }, deps("nmap.xml"));
    expect(lines).toHaveLength(2);

    const res = await fetch(`${url}/ops/security-scans`, { headers: { authorization: `Bearer ${readToken}` } });
    const body = (await res.json()) as { scans: { kind: string; status: string; untrusted: { findings: unknown[] } }[] };
    expect(body.scans.map((s) => [s.kind, s.status, s.untrusted.findings.length])).toEqual([
      ["nmap", "fail", 4],
      ["trivy", "fail", 4],
    ]);
  });
});
