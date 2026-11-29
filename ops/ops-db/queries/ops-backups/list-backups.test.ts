import { describe, it, expect, beforeEach } from "vitest";
import { throwError } from "@saflib/utils";
import type { DbKey } from "@saflib/drizzle";
import { opsDb } from "../../index.ts";
import { opsDbManager } from "../../instances.ts";
import { claimBackup } from "./claim-backup.ts";
import { listBackups } from "./list-backups.ts";
import { markBackupsDeleted } from "./mark-backups-deleted.ts";

let dbKey: DbKey;
beforeEach(() => {
  dbKey ??= opsDb.connect();
  opsDbManager.clearAllTablesForTests(dbKey);
});
const claim = (key: string, at = "2026-11-27T03:00:00Z", database = "main") =>
  throwError(claimBackup(dbKey, { database, tag: "daily", claimKey: key, now: new Date(at) }));

describe("listBackups", () => {
  it("lists kept backups newest first, since a time, up to a limit", async () => {
    const a = await claim("a", "2026-11-25T03:00:00Z");
    const b = await claim("b", "2026-11-26T03:00:00Z");
    const c = await claim("c", "2026-11-27T03:00:00Z");
    await throwError(markBackupsDeleted(dbKey, [a.id]));
    expect((await throwError(listBackups(dbKey))).map((r) => r.id)).toEqual([c.id, b.id]);
    expect((await throwError(listBackups(dbKey, { since: new Date("2026-11-27T00:00:00Z") }))).map((r) => r.id)).toEqual([c.id]);
    expect((await throwError(listBackups(dbKey, { limit: 1 }))).map((r) => r.id)).toEqual([c.id]);
  });
});
