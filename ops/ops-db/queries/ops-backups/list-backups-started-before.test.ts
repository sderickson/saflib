import { describe, it, expect, beforeEach } from "vitest";
import { throwError } from "@saflib/utils";
import type { DbKey } from "@saflib/drizzle";
import { opsDb } from "../../index.ts";
import { opsDbManager } from "../../instances.ts";
import { claimBackup } from "./claim-backup.ts";
import { listBackupsStartedBefore } from "./list-backups-started-before.ts";
import { markBackupsDeleted } from "./mark-backups-deleted.ts";

let dbKey: DbKey;
beforeEach(() => {
  dbKey ??= opsDb.connect();
  opsDbManager.clearAllTablesForTests(dbKey);
});
const claim = (key: string, at = "2026-11-27T03:00:00Z", database = "main") =>
  throwError(claimBackup(dbKey, { database, tag: "daily", claimKey: key, now: new Date(at) }));

describe("listBackupsStartedBefore", () => {
  it("lists kept backups older than the cutoff", async () => {
    const old = await claim("a", "2026-11-01T03:00:00Z");
    const gone = await claim("b", "2026-11-02T03:00:00Z");
    await claim("c", "2026-11-27T03:00:00Z");
    await throwError(markBackupsDeleted(dbKey, [gone.id]));
    expect((await throwError(listBackupsStartedBefore(dbKey, new Date("2026-11-20T00:00:00Z")))).map((r) => r.id)).toEqual([old.id]);
  });
});
