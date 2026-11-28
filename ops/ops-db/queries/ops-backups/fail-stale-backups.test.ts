import { describe, it, expect, beforeEach } from "vitest";
import { throwError } from "@saflib/utils";
import type { DbKey } from "@saflib/drizzle";
import { opsDb } from "../../index.ts";
import { opsDbManager } from "../../instances.ts";
import { claimBackup } from "./claim-backup.ts";
import { failStaleBackups } from "./fail-stale-backups.ts";
import { getBackup } from "./get-backup.ts";

let dbKey: DbKey;
beforeEach(() => {
  dbKey ??= opsDb.connect();
  opsDbManager.clearAllTablesForTests(dbKey);
});
const claim = (key: string, at = "2026-11-27T03:00:00Z", database = "main") =>
  throwError(claimBackup(dbKey, { database, tag: "daily", claimKey: key, now: new Date(at) }));

describe("failStaleBackups", () => {
  it("fails backups a dead process left running before the cutoff", async () => {
    const stale = await claim("a", "2026-11-27T00:00:00Z");
    const fresh = await claim("b", "2026-11-27T02:00:00Z");
    expect(await throwError(failStaleBackups(dbKey, new Date("2026-11-27T01:00:00Z")))).toBe(1);
    expect((await throwError(getBackup(dbKey, stale.id))).status).toBe("failed");
    expect((await throwError(getBackup(dbKey, fresh.id))).status).toBe("running");
  });
});
