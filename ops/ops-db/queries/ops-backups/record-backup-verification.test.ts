import { describe, it, expect, beforeEach } from "vitest";
import { throwError } from "@saflib/utils";
import type { DbKey } from "@saflib/drizzle";
import { opsDb } from "../../index.ts";
import { opsDbManager } from "../../instances.ts";
import { claimBackup } from "./claim-backup.ts";
import { recordBackupVerification } from "./record-backup-verification.ts";
import { OpsBackupNotFoundError } from "../../errors.ts";

let dbKey: DbKey;
beforeEach(() => {
  dbKey ??= opsDb.connect();
  opsDbManager.clearAllTablesForTests(dbKey);
});
const claim = (key: string, at = "2026-11-27T03:00:00Z", database = "main") =>
  throwError(claimBackup(dbKey, { database, tag: "daily", claimKey: key, now: new Date(at) }));

describe("recordBackupVerification", () => {
  it("records when a stored backup was read back and whether its hash matched", async () => {
    const b = await claim("k");
    const at = new Date("2026-11-28T00:00:00Z");
    expect(await throwError(recordBackupVerification(dbKey, b.id, false, at))).toMatchObject({ verified_ok: false, verified_at: at });
  });

  it("returns OpsBackupNotFoundError for an unknown id", async () => {
    expect((await recordBackupVerification(dbKey, "nope", true)).error).toBeInstanceOf(OpsBackupNotFoundError);
  });
});
