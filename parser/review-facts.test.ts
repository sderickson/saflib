import { describe, expect, it } from "vitest";
import { extractDrizzleTables, extractExports, extractReExports, extractTestCases } from "./index.ts";

describe("facts for branch review", () => {
  it("keeps the whole doc comment and line range", () => {
    const [e] = extractExports(`
/**
 * Runs a backup.
 *
 * Checks the copy before upload.
 * @param db the database
 */
export function runBackup(db: string): void {
  return;
}
`);
    expect(e).toMatchObject({
      docstring: "Runs a backup.",
      doc: "Runs a backup.\n\nChecks the copy before upload.\n@param db the database",
      line: 8,
      endLine: 10,
    });
  });

  it("records the full surface: every interface member, public class members, full const initializers", () => {
    const members = Array.from({ length: 8 }, (_, i) => `  m${i}: number;`).join("\n");
    const [iface, klass, konst] = extractExports(`
export interface Big {
${members}
}
export class Store {
  constructor(public x: number) {}
  get(key: string): number { return 0; }
  private secret = 1;
  #hidden = 2;
  static create(): Store { return new Store(1); }
}
export const scopes = ["ops:read", "ops:triage", "ops:alerts-ingest", "ops:exchange", "ops:query", "ops:more"] as const;
`);
    expect(iface!.signature).toContain("…");
    expect(iface!.surface).toContain("m7: number");
    expect(klass!.surface).toBe("constructor(public x: number)\nget(key: string): number\nstatic create(): Store");
    expect(konst!.signature!.endsWith("…")).toBe(true);
    expect(konst!.surface).toContain('"ops:more"');
  });

  it("uses a wrapped function's signature for wrapper calls", () => {
    const [q] = extractExports(`export const getBackup = queryWrapper(async (dbKey: DbKey, id: string): Promise<Backup> => { return x; });`);
    expect(q!.signature).toBe("(dbKey: DbKey, id: string): Promise<Backup>");
    expect(q!.surface).toBe("(dbKey: DbKey, id: string): Promise<Backup>");
  });

  it("extracts re-exports with their target names", () => {
    expect(
      extractReExports(`
export * from "./a.ts";
export * as ns from "./b.ts";
export { x, y as z } from "./c.ts";
export { local };
import { q } from "./d.ts";
`),
    ).toEqual([
      { specifier: "./a.ts", names: null },
      { specifier: "./b.ts", names: null, namespace: "ns" },
      { specifier: "./c.ts", names: [{ exported: "x", local: "x" }, { exported: "z", local: "y" }] },
    ]);
  });

  it("records test lines and column definitions", () => {
    expect(extractTestCases(`describe("a", () => {\n  it("b", () => {});\n});`)).toEqual([{ fullName: "a > b", line: 2 }]);
    const [table] = extractDrizzleTables(`
export const t = sqliteTable("t", {
  id: text("id").primaryKey(),
  n: integer("n").notNull(),
});`);
    expect(table!.columns.map((c) => c.definition)).toEqual(['text("id").primaryKey()', 'integer("n").notNull()']);
    expect(table).toMatchObject({ line: 2, endLine: 5 });
  });
});
