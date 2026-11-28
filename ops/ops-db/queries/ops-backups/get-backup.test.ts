import { describe, it, expect, beforeEach } from "vitest";
import { throwError } from "@saflib/utils";
import type { DbKey } from "@saflib/drizzle";
import { opsDb } from "../../index.ts";
import { opsDbManager } from "../../instances.ts";
import { claimBackup } from "./claim-backup.ts";
import { getBackup } from "./get-backup.ts";
import { OpsBackupNotFoundError } from "../../errors.ts";

let dbKey: DbKey;
beforeEach(() => {
  dbKey ??= opsDb.connect();
  opsDbManager.clearAllTablesForTests(dbKey);
});
const claim = (key: string, at = "2026-11-27T03:00:00Z", database = "main") =>
  throwError(claimBackup(dbKey, { database, tag: "daily", claimKey: key, now: new Date(at) }));

describe("getBackup", () => {
  it("gets a backup by id", async () => {
    const b = await claim("k");
    expect((await throwError(getBackup(dbKey, b.id))).claim_key).toBe("k");
  });

  it("returns OpsBackupNotFoundError for an unknown id", async () => {
    expect((await getBackup(dbKey, "nope")).error).toBeInstanceOf(OpsBackupNotFoundError);
  });
});
