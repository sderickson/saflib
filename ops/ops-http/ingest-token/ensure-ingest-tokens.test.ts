import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { mkdtempSync, readFileSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import type { DbKey } from "@saflib/drizzle";
import { findActiveByHash, hashOpsToken, listTokens, opsDb, revokeToken } from "@saflib/ops-db";
import { ensureIngestTokens } from "./ensure-ingest-tokens.ts";

describe("ensureIngestTokens", () => {
  let dbKey: DbKey;
  let dir: string;
  const read = (consumer: string) => readFileSync(path.join(dir, `${consumer}-token`), "utf8").trim();
  beforeEach(() => {
    dbKey = opsDb.connect();
    dir = path.join(mkdtempSync(path.join(tmpdir(), "ingest-tokens-")), "ingest-tokens");
  });
  afterEach(() => opsDb.disconnect(dbKey));

  it("keeps one single-scope token per consumer, replacing only a revoked one", async () => {
    expect(await ensureIngestTokens(dbKey, dir)).toEqual({ alerts: "minted", logs: "minted" });
    expect(statSync(dir).mode & 0o777).toBe(0o700);
    expect(statSync(path.join(dir, "alerts-token")).mode & 0o777).toBe(0o600);
    const alerts = (await findActiveByHash(dbKey, hashOpsToken(read("alerts")))).result!;
    const logs = (await findActiveByHash(dbKey, hashOpsToken(read("logs")))).result!;
    expect(alerts.scopes).toEqual(["ops:alerts-ingest"]);
    expect(logs.scopes).toEqual(["ops:logs-ingest"]);

    expect(await ensureIngestTokens(dbKey, dir)).toEqual({ alerts: "kept", logs: "kept" });

    const firstLogs = read("logs");
    await revokeToken(dbKey, logs.id);
    expect(await ensureIngestTokens(dbKey, dir)).toEqual({ alerts: "kept", logs: "minted" });
    expect(read("logs")).not.toBe(firstLogs);
    expect((await listTokens(dbKey)).result).toHaveLength(3);
  });
});
