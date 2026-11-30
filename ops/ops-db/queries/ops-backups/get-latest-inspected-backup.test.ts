import { describe, it, expect, beforeEach } from "vitest";
import { throwError } from "@saflib/utils";
import type { DbKey } from "@saflib/drizzle";
import { opsDb } from "../../index.ts";
import { opsDbManager } from "../../instances.ts";
import { claimBackup } from "./claim-backup.ts";
import { finishBackup } from "./finish-backup.ts";
import { getLatestInspectedBackup } from "./get-latest-inspected-backup.ts";

let dbKey: DbKey;
beforeEach(() => {
  dbKey ??= opsDb.connect();
  opsDbManager.clearAllTablesForTests(dbKey);
});
const claim = (key: string, at: string, database = "main") =>
  throwError(claimBackup(dbKey, { database, tag: "daily", claimKey: key, now: new Date(at) }));
const stats = { tables: { t: { rows: 3 } } };

describe("getLatestInspectedBackup", () => {
  it("is the newest ok or suspicious backup with stats, skipping failures and other databases", async () => {
    expect(await throwError(getLatestInspectedBackup(dbKey, "main"))).toBeUndefined();
    const ok = await claim("a", "2026-11-25T03:00:00Z");
    await throwError(finishBackup(dbKey, ok.id, { status: "ok", stats }));
    const suspicious = await claim("b", "2026-11-26T03:00:00Z");
    await throwError(finishBackup(dbKey, suspicious.id, { status: "suspicious", stats }));
    const failed = await claim("c", "2026-11-27T03:00:00Z");
    await throwError(finishBackup(dbKey, failed.id, { status: "failed", error: "disk full" }));
    const other = await claim("d", "2026-11-27T04:00:00Z", "audit");
    await throwError(finishBackup(dbKey, other.id, { status: "ok", stats }));
    expect((await throwError(getLatestInspectedBackup(dbKey, "main")))?.id).toBe(suspicious.id);
  });
});
