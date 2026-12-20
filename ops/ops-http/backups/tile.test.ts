import { afterEach, describe, it, expect, vi } from "vitest";
import type { OpsBackup, OpsBackupStatus } from "@saflib/ops-db";
import { backupsTile, summarizeBackups, summarizeExternalBackups } from "./tile.ts";

const now = new Date("2026-11-27T12:00:00Z");
const b = (database: string, hoursAgo: number, status: OpsBackupStatus, extra: Partial<OpsBackup> = {}): OpsBackup => ({
  id: `${database}-${hoursAgo}`,
  database,
  tag: "daily",
  claim_key: `${database}-${hoursAgo}`,
  started_at: new Date(now.getTime() - hoursAgo * 3_600_000),
  finished_at: null,
  status,
  size_bytes: 1,
  raw_bytes: 1,
  sha256: "h",
  object_key: "k",
  migration: null,
  stats: null,
  problems: null,
  error: null,
  verified_at: null,
  verified_ok: null,
  deleted_at: null,
  source_path: null,
  acked_at: null,
  acked_by: null,
  ack_note: null,
  ...extra,
});

describe("summarizeBackups", () => {
  it("is ok when every database has a recent good backup", () => {
    expect(summarizeBackups(["main", "kratos"], [b("main", 5, "ok"), b("kratos", 6, "ok")], now)).toEqual({
      value: "Last 5h ago",
      detail: "2 databases backed up and checked",
      tone: "ok",
    });
  });

  it("warns on suspicious, missing or day-and-a-half-old backups", () => {
    expect(summarizeBackups(["main"], [b("main", 2, "suspicious"), b("main", 26, "ok")], now).tone).toBe("warn");
    expect(summarizeBackups(["main", "kratos"], [b("main", 2, "ok")], now)).toMatchObject({ tone: "warn", detail: "kratos: no backup yet" });
    expect(summarizeBackups(["main"], [b("main", 40, "ok")], now).tone).toBe("warn");
  });

  it("is bad when the last one failed, the good one is old, or a read-back mismatched", () => {
    expect(summarizeBackups(["main"], [b("main", 1, "failed"), b("main", 20, "ok")], now).tone).toBe("bad");
    expect(summarizeBackups(["main"], [b("main", 80, "ok")], now).tone).toBe("bad");
    expect(summarizeBackups(["main"], [b("main", 2, "ok", { verified_ok: false })], now).tone).toBe("bad");
  });

  it("keeps warning about a suspicious backup until it's acknowledged, even after newer ones pass", () => {
    const flagged = b("audit", 30, "suspicious");
    expect(summarizeBackups(["audit"], [b("audit", 2, "ok"), flagged], now)).toMatchObject({
      tone: "warn",
      detail: "audit: a backup looks wrong (acknowledge it if expected)",
    });
    const acked = { ...flagged, acked_at: now, acked_by: "user:u1" };
    expect(summarizeBackups(["audit"], [b("audit", 2, "ok"), acked], now).tone).toBe("ok");
    // An acknowledged suspicious backup counts as a good one.
    expect(summarizeBackups(["audit"], [{ ...b("audit", 2, "suspicious"), acked_at: now }], now)).toMatchObject({ tone: "ok", value: "Last 2h ago" });
  });

  it("stops counting an acknowledged failure", () => {
    const failed = { ...b("main", 1, "failed"), acked_at: now, acked_by: "ops_token:t" };
    expect(summarizeBackups(["main"], [failed, b("main", 20, "ok")], now).tone).toBe("ok");
  });
});


describe("backupsTile without a backups store", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("warns in production unless the product says what covers it", async () => {
    vi.stubEnv("DEPLOYMENT_NAME", "production");
    expect(await backupsTile(undefined).tiles({ since: now })).toMatchObject({ tone: "warn", value: "Not set up" });
    expect(await backupsTile(undefined, "Daily disk snapshots").tiles({ since: now })).toMatchObject({
      tone: "todo",
      detail: "Daily disk snapshots",
    });
  });
});

describe("summarizeExternalBackups", () => {
  const now = new Date("2026-12-20T12:00:00Z");
  const source = (hoursAgo: number[], extra: object = {}) => ({
    description: "Nightly dumps",
    list: async () => hoursAgo.map((h) => ({ name: `${h}`, createdAt: new Date(now.getTime() - h * 3_600_000), sizeBytes: 1, url: null })),
    ...extra,
  });
  it("goes by the newest, late after 36h and missing after 72h", async () => {
    expect(await summarizeExternalBackups(source([30, 8]), now)).toEqual({ value: "Last 8h ago", detail: "Nightly dumps", tone: "ok" });
    expect((await summarizeExternalBackups(source([40]), now)).tone).toBe("warn");
    expect((await summarizeExternalBackups(source([80]), now)).tone).toBe("bad");
    expect((await summarizeExternalBackups(source([20], { lateAfterHours: 12 }), now)).tone).toBe("warn");
  });
  it("is bad when there are none or they can't be listed", async () => {
    expect(await summarizeExternalBackups(source([]), now)).toMatchObject({ value: "None recent", tone: "bad" });
    const failing = { description: "d", list: async () => Promise.reject(new Error("denied")) };
    expect(await summarizeExternalBackups(failing, now)).toMatchObject({ detail: "Couldn't list them: denied", tone: "bad" });
  });
});
