import { describe, it, expect, beforeEach } from "vitest";
import { throwError } from "@saflib/utils";
import type { DbKey } from "@saflib/drizzle";
import { opsDb } from "../../index.ts";
import { opsDbManager } from "../../instances.ts";
import { claimBackup } from "./claim-backup.ts";
import { OpsBackupAlreadyClaimedError } from "../../errors.ts";

let dbKey: DbKey;
beforeEach(() => {
  dbKey ??= opsDb.connect();
  opsDbManager.clearAllTablesForTests(dbKey);
});
const claim = (key: string, at = "2026-11-27T03:00:00Z", database = "main") =>
  throwError(claimBackup(dbKey, { database, tag: "daily", claimKey: key, now: new Date(at) }));

describe("claimBackup", () => {
  it("claims a key once, as a running backup with a short id", async () => {
    const b = await claim("daily:main:2026-11-27");
    expect(b).toMatchObject({ status: "running", database: "main", tag: "daily", claim_key: "daily:main:2026-11-27" });
    expect(b.id).toMatch(/^[\w-]{6,}$/);
  });

  it("returns OpsBackupAlreadyClaimedError for a key another process claimed", async () => {
    await claim("k");
    const again = await claimBackup(dbKey, { database: "main", tag: "daily", claimKey: "k" });
    expect(again.error).toBeInstanceOf(OpsBackupAlreadyClaimedError);
  });
});
