import Database from "better-sqlite3";
import type { BackupTableStats } from "@saflib/ops-objects/schemas/BackupTableStats";
import type { BackupTables } from "@saflib/ops-objects/schemas/BackupTables";

type TableStats = BackupTableStats;

export interface SqliteInspection {
  /** `ok`, or SQLite's first complaint. */
  integrity: string;
  /** Latest migration: drizzle's newest hash, or Kratos's newest version. */
  migration: string | null;
  tables: BackupTables;
}

const quote = (name: string) => `"${name.replace(/"/g, '""')}"`;

/** Integrity, migration and per-table stats of a SQLite file (opened read-only). */
export function inspectSqlite(path: string): SqliteInspection {
  const db = new Database(path, { readonly: true, fileMustExist: true });
  try {
    const integrity = String((db.prepare("PRAGMA integrity_check").get() as Record<string, unknown>)?.integrity_check ?? "unknown");
    const tableNames = (
      db.prepare(`SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'`).all() as { name: string }[]
    ).map((t) => t.name);

    let migration: string | null = null;
    if (tableNames.includes("__drizzle_migrations")) {
      const m = db.prepare(`SELECT hash FROM __drizzle_migrations ORDER BY created_at DESC LIMIT 1`).get() as { hash?: string } | undefined;
      migration = m?.hash ? `drizzle:${m.hash.slice(0, 12)}` : null;
    } else if (tableNames.includes("schema_migration")) {
      const m = db.prepare(`SELECT version FROM schema_migration ORDER BY version DESC LIMIT 1`).get() as { version?: string } | undefined;
      migration = m?.version ? `kratos:${m.version}` : null;
    }

    const tables: Record<string, TableStats> = {};
    for (const name of tableNames) {
      // FTS shadow tables and the like add noise; skip virtual-table internals.
      if (/_(data|idx|docsize|config|content)$/.test(name) && tableNames.includes(name.replace(/_(data|idx|docsize|config|content)$/, ""))) continue;
      const cols = new Set((db.prepare(`PRAGMA table_info(${quote(name)})`).all() as { name: string }[]).map((c) => c.name));
      const parts = ["count(*) AS rows"];
      if (cols.has("created_at")) parts.push("min(created_at) AS created_min", "max(created_at) AS created_max");
      if (cols.has("updated_at")) parts.push("min(updated_at) AS updated_min", "max(updated_at) AS updated_max");
      tables[name] = db.prepare(`SELECT ${parts.join(", ")} FROM ${quote(name)}`).get() as TableStats;
    }
    return { integrity, migration, tables };
  } finally {
    db.close();
  }
}

/** A database's total rows across its tables. */
export const totalRows = (tables: Record<string, TableStats>) => Object.values(tables).reduce((sum, t) => sum + t.rows, 0);

/**
 * Why a backup looks wrong compared with the previous one: the database
 * nearly vanished. Tables come and go and queues and logs swing widely, so
 * only the whole database counts: it lost every row (or every table), or
 * fell to `remaining` of its previous total or less (once that total was at
 * least 100 rows, so small databases don't trip it). Default 10%.
 */
export function checkVanished(
  previous: Record<string, TableStats> | undefined,
  current: Record<string, TableStats>,
  remaining = 0.1,
): string[] {
  if (!previous) return [];
  const before = totalRows(previous);
  const after = totalRows(current);
  if (before === 0) return [];
  if (Object.keys(current).length === 0) return [`no tables left (had ${before.toLocaleString("en-US")} rows)`];
  if (after === 0) return [`now empty (had ${before.toLocaleString("en-US")} rows)`];
  if (before >= 100 && after <= before * remaining) {
    const pct = Math.round((1 - after / before) * 100);
    return [`rows fell from ${before.toLocaleString("en-US")} to ${after.toLocaleString("en-US")} (−${pct}%)`];
  }
  return [];
}
