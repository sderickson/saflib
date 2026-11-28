import { describe, it, expect, beforeEach } from "vitest";
import { throwError } from "@saflib/utils";
import type { DbKey } from "@saflib/drizzle";
import { opsDb } from "../../index.ts";
import { opsDbManager } from "../../instances.ts";
import { claimBackup } from "./claim-backup.ts";
import { finishBackup } from "./finish-backup.ts";
import { OpsBackupNotFoundError } from "../../errors.ts";

let dbKey: DbKey;
beforeEach(() => {
  dbKey ??= opsDb.connect();
  opsDbManager.clearAllTablesForTests(dbKey);
});
const claim = (key: string, at = "2026-11-27T03:00:00Z", database = "main") =>
  throwError(claimBackup(dbKey, { database, tag: "daily", claimKey: key, now: new Date(at) }));

describe("finishBackup", () => {
  it("records the outcome, with stats and problems as JSON", async () => {
    const b = await claim("k");
    const done = await throwError(
      finishBackup(dbKey, b.id, { status: "suspicious", sha256: "abc", stats: { tables: { t: { rows: 3 } } }, problems: ["t shrank"] }),
    );
    expect(done).toMatchObject({ status: "suspicious", sha256: "abc", stats: { tables: { t: { rows: 3 } } }, problems: ["t shrank"] });
    expect(done.finished_at).toBeInstanceOf(Date);
  });

  it("stores no problems as null", async () => {
    const b = await claim("k");
    expect((await throwError(finishBackup(dbKey, b.id, { status: "ok", problems: [] }))).problems).toBeNull();
  });

  it("returns OpsBackupNotFoundError for an unknown id", async () => {
    expect((await finishBackup(dbKey, "nope", { status: "ok" })).error).toBeInstanceOf(OpsBackupNotFoundError);
  });
});
