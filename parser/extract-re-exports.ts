import ts from "typescript";
import type { ReExportEntry } from "./types.ts";

/**
 * Extract `export … from "…"` declarations (syntactic parser only), keeping
 * which name each re-export takes from the target module. Used to resolve a
 * package's public surface from its entry points.
 *
 * - `export * from "./a"` → `{ specifier: "./a", names: null }`
 * - `export * as ns from "./a"` → `{ specifier: "./a", names: null, namespace: "ns" }`
 * - `export { a, b as c } from "./a"` → names `[{ exported: "a", local: "a" }, { exported: "c", local: "b" }]`
 */
export function extractReExports(source: string): ReExportEntry[] {
  const sf = ts.createSourceFile("source.ts", source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const out: ReExportEntry[] = [];
  for (const statement of sf.statements) {
    if (!ts.isExportDeclaration(statement) || !statement.moduleSpecifier) continue;
    if (!ts.isStringLiteral(statement.moduleSpecifier)) continue;
    const specifier = statement.moduleSpecifier.text;
    const clause = statement.exportClause;
    if (!clause) {
      out.push({ specifier, names: null });
    } else if (ts.isNamespaceExport(clause)) {
      out.push({ specifier, names: null, namespace: clause.name.text });
    } else {
      out.push({
        specifier,
        names: clause.elements.map((el) => ({
          exported: el.name.text,
          local: el.propertyName?.text ?? el.name.text,
        })),
      });
    }
  }
  return out;
}
