import { describe, expect, it } from "vitest";
import request from "supertest";
import { createToken, opsDb, type OpsTokenScope } from "@saflib/ops-db";
import { throwError } from "@saflib/utils";
import { createApp } from "../../http.ts";

async function setup() {
  const dbKey = opsDb.connect();
  const app = createApp({ dbKey });
  const token = async (scopes: OpsTokenScope[]) => {
    const { token } = await throwError(createToken(dbKey, { name: "t", scopes, createdBy: null }));
    return { authorization: `Bearer ${token}` };
  };
  return {
    app,
    reporter: await token(["ops:report"]),
    reader: await token(["ops:read"]),
    triager: await token(["ops:read", "ops:triage"]),
  };
}

// Relative to now: a scan's age decides whether it's stale (see staleness.ts).
const hoursAgo = (n: number) => new Date(Date.now() - n * 3_600_000).toISOString();
const report = (overrides: Record<string, unknown> = {}) => ({
  kind: "trivy",
  target: "app",
  status: "fail",
  findings: [{ severity: "high", title: "openssl <script> overread", rule: "CVE-2026-1234", location: "libssl3", fixable: true }],
  summary: { critical: 0, high: 1, medium: 0, low: 4, info: 0 },
  ran_at: hoursAgo(2),
  image_digest: "sha256:abc",
  ...overrides,
});

describe("/ops/security-scans", () => {
  it("records a report and lists the latest per scan, findings under untrusted", async () => {
    const { app, reporter, reader } = await setup();
    const posted = await request(app).post("/ops/security-scans").set(reporter).send(report()).expect(200);
    expect(posted.body.scan).toMatchObject({ kind: "trivy", target: "app", status: "fail", image_digest: "sha256:abc" });
    expect(posted.body.scan.reported_by).toBeTruthy();

    await request(app)
      .post("/ops/security-scans")
      .set(reporter)
      .send(report({ status: "pass", findings: [], summary: { critical: 0, high: 0, medium: 0, low: 0, info: 0 }, ran_at: hoursAgo(1) }))
      .expect(200);
    await request(app).post("/ops/security-scans").set(reporter).send(report({ kind: "nmap", target: "vm-1" })).expect(200);

    const latest = await request(app).get("/ops/security-scans").set(reader).expect(200);
    expect(latest.body.scans.map((s: { kind: string; status: string }) => [s.kind, s.status])).toEqual([
      ["nmap", "fail"],
      ["trivy", "pass"],
    ]);

    const history = await request(app)
      .get("/ops/security-scans/history")
      .query({ kind: "trivy", target: "app" })
      .set(reader)
      .expect(200);
    expect(history.body.scans.map((s: { status: string }) => s.status)).toEqual(["pass", "fail"]);
    expect(history.body.scans[1].untrusted.findings[0]).toMatchObject({ title: "openssl <script> overread", fixable: true });
  });

  it("flags scans that stopped reporting, on the list and the Overview", async () => {
    const { app, reporter, reader } = await setup();
    const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();
    const clean = { status: "pass", findings: [], summary: { critical: 0, high: 0, medium: 0, low: 0, info: 0 } };
    await request(app).post("/ops/security-scans").set(reporter).send(report({ ...clean, ran_at: daysAgo(10) })).expect(200);
    await request(app).post("/ops/security-scans").set(reporter).send(report({ ...clean, kind: "canary", target: "prod", ran_at: daysAgo(1) })).expect(200);

    const latest = await request(app).get("/ops/security-scans").set(reader).expect(200);
    expect(latest.body.scans.map((s: { kind: string; stale: boolean }) => [s.kind, s.stale])).toEqual([
      ["canary", false],
      ["trivy", true],
    ]);
    const digest = (await request(app).get("/ops/digest").set(reader).expect(200)).body.digest;
    expect(digest.tiles.find((t: { key: string }) => t.key === "security-scans")).toMatchObject({ tone: "bad", value: "1 scan stopped reporting" });
  });

  it("only lets a report token write, and only read tokens read", async () => {
    const { app, reporter, reader } = await setup();
    await request(app).post("/ops/security-scans").set(reader).send(report()).expect(403);
    await request(app).get("/ops/security-scans").set(reporter).expect(403);
  });

  it("sets acknowledged findings aside: on the list, the Overview and the metric, until they lapse or are withdrawn", async () => {
    const { app, reporter, reader, triager } = await setup();
    const findings = [
      { severity: "critical", title: "grpc", rule: "CVE-1", fixable: true, effect: "fail" },
      { severity: "high", title: "docker", rule: "CVE-2", effect: "warn" },
      { severity: "medium", title: "minor", rule: "CVE-3" },
    ];
    const summary = { critical: 1, high: 1, medium: 1, low: 0, info: 0 };
    await request(app).post("/ops/security-scans").set(reporter).send(report({ target: "prom", findings, summary })).expect(200);
    // Stored to the second.
    const until = new Date(Math.floor(Date.now() / 1000) * 1000 + 90 * 86_400_000).toISOString();
    const ack = (rules: string[]) => ({ kind: "trivy", target: "prom", rules, note: "Not exposed", until });

    const acked = await request(app).post("/ops/security-scans/acks").set(triager).send(ack(["CVE-1"])).expect(200);
    expect(acked.body.acks).toEqual([expect.objectContaining({ rule: "CVE-1", note: "Not exposed", until, acked_by: expect.stringMatching(/^ops_token:/) })]);
    const status = async () => {
      const body = (await request(app).get("/ops/security-scans").set(reader).expect(200)).body;
      return { effective: body.scans[0].effective_status, reported: body.scans[0].status, acks: body.acks.length };
    };
    expect(await status()).toEqual({ effective: "warn", reported: "fail", acks: 1 });

    await request(app).post("/ops/security-scans/acks").set(triager).send(ack(["CVE-2"])).expect(200);
    expect(await status()).toEqual({ effective: "pass", reported: "fail", acks: 2 });
    const digest = (await request(app).get("/ops/digest").set(reader).expect(200)).body.digest;
    expect(digest.tiles.find((t: { key: string }) => t.key === "security-scans")).toMatchObject({ tone: "ok" });
    const metrics = (await request(app).get("/metrics")).text;
    expect(metrics).toMatch(/saf_security_scan_failed\{kind="trivy",target="prom"\} 0/);

    const { body } = await request(app).get("/ops/security-scans").set(reader);
    const cve2 = body.acks.find((a: { rule: string }) => a.rule === "CVE-2");
    await request(app).delete(`/ops/security-scans/acks/${cve2.id}`).set(triager).expect(200);
    expect(await status()).toEqual({ effective: "warn", reported: "fail", acks: 1 });
    await request(app).delete(`/ops/security-scans/acks/${cve2.id}`).set(triager).expect(404);
  });

  it("wants a revisit date within a year, and ops:triage", async () => {
    const { app, reader, triager } = await setup();
    const ack = (days: number) => ({ kind: "trivy", target: "prom", rules: ["CVE-1"], note: "n", until: new Date(Date.now() + days * 86_400_000).toISOString() });
    await request(app).post("/ops/security-scans/acks").set(triager).send(ack(-1)).expect(400);
    await request(app).post("/ops/security-scans/acks").set(triager).send(ack(400)).expect(400);
    await request(app).post("/ops/security-scans/acks").set(reader).send(ack(30)).expect(403);
  });

  it("removes a retired scan, with ops:triage", async () => {
    const { app, reporter, reader, triager } = await setup();
    await request(app).post("/ops/security-scans").set(reporter).send(report({ target: "prom/prometheus", image: "prom/prometheus:v3.16.0" })).expect(200);
    await request(app).post("/ops/security-scans").set(reporter).send(report({ target: "prom/prometheus:v3.5.0" })).expect(200);
    const retired = { kind: "trivy", target: "prom/prometheus:v3.5.0" };

    await request(app).delete("/ops/security-scans").query(retired).set(reader).expect(403);
    const removed = await request(app).delete("/ops/security-scans").query(retired).set(triager).expect(200);
    expect(removed.body).toEqual({ reports: 1 });
    await request(app).delete("/ops/security-scans").query(retired).set(triager).expect(404);

    const { body } = await request(app).get("/ops/security-scans").set(reader).expect(200);
    expect(body.scans.map((s: { target: string; image: string | null }) => [s.target, s.image])).toEqual([
      ["prom/prometheus", "prom/prometheus:v3.16.0"],
    ]);
  });
});
