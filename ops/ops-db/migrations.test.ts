import { describe, expect, it } from "vitest";
import Database from "better-sqlite3";
import { readFileSync } from "node:fs";
import path from "node:path";

const dir = path.join(import.meta.dirname, "migrations");
const journal = JSON.parse(readFileSync(path.join(dir, "meta/_journal.json"), "utf8")) as { entries: { idx: number; tag: string }[] };
const apply = (db: Database.Database, tag: string) => {
  for (const stmt of readFileSync(path.join(dir, `${tag}.sql`), "utf8").split("--> statement-breakpoint")) {
    if (stmt.trim()) db.exec(stmt);
  }
};

describe("0011 singular table names", () => {
  it("copies every row from the old plural tables, then drops them", () => {
    const db = new Database(":memory:");
    const before = journal.entries.filter((e) => e.idx < 11);
    for (const e of before) apply(db, e.tag);
    db.exec(`INSERT INTO ops_tokens (id, name, token_prefix, token_hash, scopes, created_at) VALUES ('t1', 'agent', 'abc', 'h1', '["ops:read"]', 1)`);
    db.exec(`INSERT INTO ops_boots (id, service_name, started_at, node_version, new_build, released_at) VALUES ('b1', 'svc', 1, 'v26', 1, 5)`);
    db.exec(`INSERT INTO ops_backups (id, database, tag, claim_key, started_at, status, stats) VALUES ('k1', 'main', 'daily', 'c1', 1, 'ok', '{"tables":{}}')`);

    apply(db, journal.entries.find((e) => e.idx === 11)!.tag);

    expect(db.prepare("SELECT id, scopes FROM ops_token").all()).toEqual([{ id: "t1", scopes: '["ops:read"]' }]);
    expect(db.prepare("SELECT id, new_build, released_at FROM ops_boot").all()).toEqual([{ id: "b1", new_build: 1, released_at: 5 }]);
    expect(db.prepare("SELECT id, stats FROM ops_backup").all()).toEqual([{ id: "k1", stats: '{"tables":{}}' }]);
    expect(db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'ops_tokens'").get()).toBeUndefined();
  });
});
