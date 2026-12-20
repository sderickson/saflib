import { describe, expect, it } from "vitest";
import request from "supertest";
import Database from "better-sqlite3";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { claimBackup, createToken, finishBackup, opsDb } from "@saflib/ops-db";
import { TestObjectStore } from "@saflib/object-store";
import { throwError } from "@saflib/utils";
import { createApp } from "../../http.ts";
import { runManualBackups } from "../../backups/runner.ts";

describe("GET /ops/backups", () => {
  it("lists backups with their table stats", async () => {
    const path = join(mkdtempSync(join(tmpdir(), "bkr-")), "main.sqlite");
    new Database(path).exec(`CREATE TABLE notes (id INTEGER PRIMARY KEY); INSERT INTO notes DEFAULT VALUES`);
    const dbKey = opsDb.connect();
    const backups = { databases: [{ name: "main", path }], store: new TestObjectStore() };
    const app = createApp({ dbKey, backups });
    await runManualBackups({ dbKey, config: backups });
    const { token } = await throwError(createToken(dbKey, { name: "t", scopes: ["ops:read"], createdBy: null }));
    const res = await request(app).get("/ops/backups").set("authorization", `Bearer ${token}`).expect(200);
    expect(res.body).toMatchObject({ configured: true, retention_days: 14, databases: ["main"] });
    expect(res.body.backups[0]).toMatchObject({ database: "main", tag: "manual", status: "ok", tables: { notes: { rows: 1 } }, problems: [] });
    // Starting a backup is for site admins (session), not tokens.
    await request(app).post("/ops/backups/run").set("authorization", `Bearer ${token}`).expect(401);
  });

  it("runs the daily maintenance for the cron job (site admins)", async () => {
    const path = join(mkdtempSync(join(tmpdir(), "bkm-")), "main.sqlite");
    new Database(path).exec(`CREATE TABLE notes (id INTEGER PRIMARY KEY)`);
    const dbKey = opsDb.connect();
    const app = createApp({ dbKey, backups: { databases: [{ name: "main", path }], store: new TestObjectStore() } });
    const admin = {
      "x-requested-with": "XMLHttpRequest",
      "x-user-id": "admin-1",
      "x-user-email": "admin@example.com",
      "x-user-email-verified": "true",
      "x-user-is-admin": "true",
      "x-user-mfa-completed": "true",
    };
    const first = await request(app).post("/ops/backups/maintenance").set(admin).send({}).expect(200);
    expect(first.body).toEqual({ configured: true, backed_up: 1, failed: 0, removed: 0, verified: 1 });
    // Once a day: running again backs nothing new up.
    const again = await request(app).post("/ops/backups/maintenance").set(admin).send({}).expect(200);
    expect(again.body.backed_up).toBe(0);
  });

  it("says when backups aren't configured", async () => {
    const dbKey = opsDb.connect();
    const app = createApp({ dbKey });
    const { token } = await throwError(createToken(dbKey, { name: "t", scopes: ["ops:read"], createdBy: null }));
    const res = await request(app).get("/ops/backups").set("authorization", `Bearer ${token}`).expect(200);
    expect(res.body).toEqual({ configured: false, retention_days: null, databases: [], backups: [], external: null });
  });

  it("lists the product's backups kept elsewhere, newest first, and says when listing fails", async () => {
    const dbKey = opsDb.connect();
    const at = (h: number) => new Date(Date.now() - h * 3_600_000);
    const backup = (name: string, hoursAgo: number) => ({ name, createdAt: at(hoursAgo), sizeBytes: 10, url: null });
    let fail = false;
    const app = createApp({
      dbKey,
      externalBackups: {
        description: "Nightly dumps",
        list: async () => {
          if (fail) throw new Error("bucket says no");
          return [backup("old.zip", 30), backup("new.zip", 6)];
        },
      },
    });
    const { token } = await throwError(createToken(dbKey, { name: "t", scopes: ["ops:read"], createdBy: null }));
    const get = async () => (await request(app).get("/ops/backups").set("authorization", `Bearer ${token}`).expect(200)).body;
    expect((await get()).external).toMatchObject({ description: "Nightly dumps", error: null, backups: [{ name: "new.zip" }, { name: "old.zip" }] });
    fail = true;
    expect((await get()).external).toEqual({ description: "Nightly dumps", error: "bucket says no", backups: [] });
  });
});

describe("POST /ops/backups/:id/ack", () => {
  it("lets a triage token acknowledge a suspicious or failed backup, but not one that passed", async () => {
    const dbKey = opsDb.connect();
    const app = createApp({ dbKey });
    const backup = async (key: string, status: "ok" | "suspicious" | "failed") => {
      const b = await throwError(claimBackup(dbKey, { database: "audit", tag: "daily", claimKey: key, now: new Date() }));
      return throwError(finishBackup(dbKey, b.id, { status }));
    };
    const token = async (scopes: ("ops:read" | "ops:triage")[]) => {
      const { token } = await throwError(createToken(dbKey, { name: "t", scopes, createdBy: null }));
      return { auth: { authorization: `Bearer ${token}` } };
    };
    const triage = await token(["ops:triage"]);
    const reader = await token(["ops:read"]);

    const flagged = await backup("a", "suspicious");
    const res = await request(app).post(`/ops/backups/${flagged.id}/ack`).set(triage.auth).send({ note: "audit rotated" }).expect(200);
    expect(res.body.backup).toMatchObject({ id: flagged.id, status: "suspicious", ack_note: "audit rotated" });
    expect(res.body.backup.acked_by).toMatch(/^ops_token:/);
    expect(res.body.backup.acked_at).toBeTruthy();

    // No body is fine.
    const failed = await backup("b", "failed");
    expect((await request(app).post(`/ops/backups/${failed.id}/ack`).set(triage.auth).expect(200)).body.backup.ack_note).toBeNull();

    const ok = await backup("c", "ok");
    await request(app).post(`/ops/backups/${ok.id}/ack`).set(triage.auth).expect(409);
    await request(app).post("/ops/backups/nope/ack").set(triage.auth).expect(404);
    await request(app).post(`/ops/backups/${flagged.id}/ack`).set(reader.auth).expect(403);
  });
});

