import { describe, it, expect, beforeEach } from "vitest";
import { throwError } from "@saflib/utils";
import type { DbKey } from "@saflib/drizzle";
import { opsDb } from "../../index.ts";
import { opsDbManager } from "../../instances.ts";
import { claimBackup } from "./claim-backup.ts";
import { finishBackup } from "./finish-backup.ts";
import { ackBackup } from "./ack-backup.ts";
import { OpsBackupNotAcknowledgeableError, OpsBackupNotFoundError } from "../../errors.ts";

let dbKey: DbKey;
beforeEach(() => {
  dbKey ??= opsDb.connect();
  opsDbManager.clearAllTablesForTests(dbKey);
});
const backup = async (key: string, status: "ok" | "suspicious" | "failed") => {
  const b = await throwError(claimBackup(dbKey, { database: "main", tag: "daily", claimKey: key, now: new Date("2026-11-27T03:00:00Z") }));
  return throwError(finishBackup(dbKey, b.id, { status }));
};

describe("ackBackup", () => {
  it("records who acknowledged a suspicious or failed backup, and why", async () => {
    const b = await backup("a", "suspicious");
    const at = new Date("2026-11-28T10:00:00Z");
    const acked = await throwError(ackBackup(dbKey, b.id, { by: "ops_token:tok_1", note: "  audit rotated  ", at }));
    expect(acked).toMatchObject({ acked_at: at, acked_by: "ops_token:tok_1", ack_note: "audit rotated", status: "suspicious" });
    const failed = await backup("b", "failed");
    expect((await throwError(ackBackup(dbKey, failed.id, { by: "user:u1" }))).ack_note).toBeNull();
  });

  it("refuses a backup that passed, and one that doesn't exist", async () => {
    const ok = await backup("a", "ok");
    expect((await ackBackup(dbKey, ok.id, { by: "user:u1" })).error).toBeInstanceOf(OpsBackupNotAcknowledgeableError);
    expect((await ackBackup(dbKey, "nope", { by: "user:u1" })).error).toBeInstanceOf(OpsBackupNotFoundError);
  });
});
