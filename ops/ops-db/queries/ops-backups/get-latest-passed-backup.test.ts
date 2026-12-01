import { describe, it, expect, beforeEach } from "vitest";
import { throwError } from "@saflib/utils";
import type { DbKey } from "@saflib/drizzle";
import { opsDb } from "../../index.ts";
import { opsDbManager } from "../../instances.ts";
import { claimBackup } from "./claim-backup.ts";
import { finishBackup } from "./finish-backup.ts";
import { getLatestPassedBackup } from "./get-latest-passed-backup.ts";
import { ackBackup } from "./ack-backup.ts";

let dbKey: DbKey;
beforeEach(() => {
  dbKey ??= opsDb.connect();
  opsDbManager.clearAllTablesForTests(dbKey);
});
const claim = (key: string, at = "2026-11-27T03:00:00Z", database = "main") =>
  throwError(claimBackup(dbKey, { database, tag: "daily", claimKey: key, now: new Date(at) }));

describe("getLatestPassedBackup", () => {
  it("is the newest ok backup of that database, skipping suspicious ones and other databases", async () => {
    expect(await throwError(getLatestPassedBackup(dbKey, "main"))).toBeUndefined();
    const ok = await claim("a", "2026-11-26T03:00:00Z");
    await throwError(finishBackup(dbKey, ok.id, { status: "ok" }));
    const bad = await claim("b", "2026-11-27T03:00:00Z");
    await throwError(finishBackup(dbKey, bad.id, { status: "suspicious" }));
    const other = await claim("c", "2026-11-27T04:00:00Z", "audit");
    await throwError(finishBackup(dbKey, other.id, { status: "ok" }));
    expect((await throwError(getLatestPassedBackup(dbKey, "main")))?.id).toBe(ok.id);
  });

  it("counts a suspicious backup someone acknowledged as passed", async () => {
    const ok = await claim("a", "2026-11-26T03:00:00Z");
    await throwError(finishBackup(dbKey, ok.id, { status: "ok" }));
    const bad = await claim("b", "2026-11-27T03:00:00Z");
    await throwError(finishBackup(dbKey, bad.id, { status: "suspicious" }));
    await throwError(ackBackup(dbKey, bad.id, { by: "user:u1" }));
    expect((await throwError(getLatestPassedBackup(dbKey, "main")))?.id).toBe(bad.id);
  });
});
