import { describe, it, expect, beforeEach } from "vitest";
import { throwError } from "@saflib/utils";
import type { DbKey } from "@saflib/drizzle";
import { opsDb } from "../../index.ts";
import { opsDbManager } from "../../instances.ts";
import { claimBackup } from "./claim-backup.ts";
import { getBackup } from "./get-backup.ts";
import { markBackupsDeleted } from "./mark-backups-deleted.ts";

let dbKey: DbKey;
beforeEach(() => {
  dbKey ??= opsDb.connect();
  opsDbManager.clearAllTablesForTests(dbKey);
});
const claim = (key: string, at = "2026-11-27T03:00:00Z", database = "main") =>
  throwError(claimBackup(dbKey, { database, tag: "daily", claimKey: key, now: new Date(at) }));

describe("markBackupsDeleted", () => {
  it("marks the given backups removed and says how many", async () => {
    const a = await claim("a");
    const at = new Date("2026-11-28T00:00:00Z");
    expect(await throwError(markBackupsDeleted(dbKey, [a.id, "nope"], at))).toBe(1);
    expect((await throwError(getBackup(dbKey, a.id))).deleted_at).toEqual(at);
    expect(await throwError(markBackupsDeleted(dbKey, []))).toBe(0);
  });
});
