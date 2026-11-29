import ts from "typescript";
import type { ExportEntry, ExportKind } from "./types.ts";
import { leadingDoc, leadingDocstring } from "./jsdoc.ts";

/**
 * Extract exported symbols from TypeScript/JavaScript source using the syntactic
 * parser only (`ts.createSourceFile` — no type-checker, no `node_modules`).
 *
 * Covers `export function` / `class` / `interface` / `type` / `const` (and
 * `let`/`var` as `"variable"`) / `enum`, plus `export { name }` / `export { name as
 * alias }` (named exports are tagged `"variable"` when kind can't be known from
 * the export clause alone). Skips `export * from` and default-export expressions
 * without a name.
 *
 * Each entry includes a syntactic {@link ExportEntry.signature} for display/diff
 * and an optional {@link ExportEntry.docstring} from leading JSDoc.
 */
export function extractExports(source: string): ExportEntry[] {
  const sf = ts.createSourceFile(
    "source.ts",
    source,
    ts.ScriptTarget.Latest,
    /*setParentNodes*/ true,
    ts.ScriptKind.TS,
  );

  const entries: ExportEntry[] = [];

  for (const statement of sf.statements) {
    if (ts.isExportDeclaration(statement)) {
      // export { a, b as c } [from "..."]
      if (statement.exportClause && ts.isNamedExports(statement.exportClause)) {
        for (const el of statement.exportClause.elements) {
          // el.name is the exported name (`bee` in `export { b as bee }`).
          entries.push({
            name: el.name.text,
            kind: "variable",
            signature: null,
            docstring: null,
            doc: null,
            surface: null,
            ...lines(sf, statement),
          });
        }
      }
      continue;
    }

    if (!hasExportModifier(statement)) continue;

    const docstring = leadingDocstring(sf, statement);
    const meta = { doc: leadingDoc(sf, statement), ...lines(sf, statement) };

    if (ts.isFunctionDeclaration(statement) && statement.name) {
      entries.push({
        name: statement.name.text,
        kind: "function",
        signature: functionLikeSignature(sf, statement),
        docstring,
        surface: functionLikeSignature(sf, statement),
        ...meta,
      });
      continue;
    }
    if (ts.isClassDeclaration(statement) && statement.name) {
      entries.push({
        name: statement.name.text,
        kind: "class",
        signature: classSignature(sf, statement),
        docstring,
        surface: classSurface(sf, statement),
        ...meta,
      });
      continue;
    }
    if (ts.isInterfaceDeclaration(statement)) {
      entries.push({
        name: statement.name.text,
        kind: "interface",
        signature: typeLiteralSignature(sf, statement),
        docstring,
        surface: typeLiteralSignature(sf, statement, Infinity),
        ...meta,
      });
      continue;
    }
    if (ts.isTypeAliasDeclaration(statement)) {
      entries.push({
        name: statement.name.text,
        kind: "type",
        signature: `= ${compact(statement.type.getText(sf))}`,
        docstring,
        surface: `${typeParams(sf, statement)}= ${compact(statement.type.getText(sf))}`,
        ...meta,
      });
      continue;
    }
    if (ts.isEnumDeclaration(statement)) {
      entries.push({
        name: statement.name.text,
        kind: "enum",
        signature: enumSignature(sf, statement),
        docstring,
        surface: `{ ${statement.members.map((m) => compact(m.getText(sf))).join(", ")} }`,
        ...meta,
      });
      continue;
    }
    if (ts.isVariableStatement(statement)) {
      const kind = variableKind(statement.declarationList);
      for (const decl of statement.declarationList.declarations) {
        if (ts.isIdentifier(decl.name)) {
          entries.push({
            name: decl.name.text,
            kind,
            signature: variableSignature(sf, decl),
            // JSDoc lives on the variable statement, not each declarator.
            docstring,
            surface: variableSurface(sf, decl),
            ...meta,
          });
        }
      }
    }
  }

  return entries;
}

function hasExportModifier(node: ts.Node): boolean {
  return (
    (ts.canHaveModifiers(node) ? ts.getModifiers(node) : undefined)?.some(
      (m) => m.kind === ts.SyntaxKind.ExportKeyword,
    ) ?? false
  );
}

function variableKind(
  list: ts.VariableDeclarationList,
): Extract<ExportKind, "const" | "variable"> {
  if ((list.flags & ts.NodeFlags.Const) !== 0) return "const";
  return "variable";
}

function functionLikeSignature(
  sf: ts.SourceFile,
  node: ts.SignatureDeclaration,
): string {
  const typeParams = node.typeParameters?.length
    ? `<${node.typeParameters.map((p) => p.getText(sf)).join(", ")}>`
    : "";
  const params = (node.parameters ?? [])
    .map((p) => compact(p.getText(sf)))
    .join(", ");
  const ret = node.type ? `: ${compact(node.type.getText(sf))}` : "";
  return `${typeParams}(${params})${ret}`;
}

function variableSignature(
  sf: ts.SourceFile,
  decl: ts.VariableDeclaration,
): string | null {
  if (decl.type && !decl.initializer) {
    return `: ${compact(decl.type.getText(sf))}`;
  }
  const init = decl.initializer;
  if (init && (ts.isArrowFunction(init) || ts.isFunctionExpression(init))) {
    if (decl.type) {
      return `: ${compact(decl.type.getText(sf))}`;
    }
    return functionLikeSignature(sf, init);
  }
  const wrapped = !decl.type ? wrappedFunction(init) : undefined;
  if (wrapped) return functionLikeSignature(sf, wrapped);
  if (decl.type) {
    return `: ${compact(decl.type.getText(sf))}`;
  }
  if (init) {
    const text = compact(init.getText(sf));
    if (text.length > 80) return `= ${text.slice(0, 77)}…`;
    return `= ${text}`;
  }
  return null;
}

function classSignature(
  sf: ts.SourceFile,
  node: ts.ClassDeclaration,
): string {
  const ctor = node.members.find(
    (m): m is ts.ConstructorDeclaration => ts.isConstructorDeclaration(m),
  );
  if (ctor) {
    return `constructor${functionLikeSignature(sf, ctor)}`;
  }
  const heritage = [
    ...(node.heritageClauses ?? []).flatMap((c) =>
      c.types.map((t) => compact(t.getText(sf))),
    ),
  ];
  return heritage.length ? `extends ${heritage.join(", ")}` : "(class)";
}

function typeLiteralSignature(
  sf: ts.SourceFile,
  node: ts.InterfaceDeclaration,
  maxMembers = 6,
): string {
  const heritage = (node.heritageClauses ?? [])
    .flatMap((c) => c.types.map((t) => compact(t.getText(sf))))
    .join(", ");
  const members = node.members
    .slice(0, maxMembers)
    .map((m) => compact(withoutJsdoc(m.getText(sf))).replace(/;$/, ""))
    .join("; ");
  const more = node.members.length > maxMembers ? "; …" : "";
  const body = `{ ${members}${more} }`;
  const head = `${typeParams(sf, node)}${heritage ? `extends ${heritage} ` : ""}`;
  return `${head}${body}`;
}

function typeParams(
  sf: ts.SourceFile,
  node: ts.InterfaceDeclaration | ts.TypeAliasDeclaration,
): string {
  return node.typeParameters?.length
    ? `<${node.typeParameters.map((p) => compact(p.getText(sf))).join(", ")}> `
    : "";
}

/** A class's constructor and public members, one per line. */
function classSurface(sf: ts.SourceFile, node: ts.ClassDeclaration): string {
  const parts: string[] = [];
  const heritage = (node.heritageClauses ?? []).flatMap((c) =>
    c.types.map((t) => compact(t.getText(sf))),
  );
  if (heritage.length) parts.push(`extends ${heritage.join(", ")}`);
  for (const m of node.members) {
    const mods = ts.canHaveModifiers(m) ? (ts.getModifiers(m) ?? []) : [];
    if (mods.some((x) => x.kind === ts.SyntaxKind.PrivateKeyword || x.kind === ts.SyntaxKind.ProtectedKeyword)) continue;
    if (m.name && ts.isPrivateIdentifier(m.name)) continue;
    const isStatic = mods.some((x) => x.kind === ts.SyntaxKind.StaticKeyword) ? "static " : "";
    const name = m.name ? m.name.getText(sf) : "";
    if (ts.isConstructorDeclaration(m)) parts.push(`constructor${functionLikeSignature(sf, m)}`);
    else if (ts.isMethodDeclaration(m) || ts.isGetAccessor(m) || ts.isSetAccessor(m)) {
      const prefix = ts.isGetAccessor(m) ? "get " : ts.isSetAccessor(m) ? "set " : "";
      parts.push(`${isStatic}${prefix}${name}${functionLikeSignature(sf, m)}`);
    } else if (ts.isPropertyDeclaration(m)) {
      parts.push(`${isStatic}${name}${m.type ? `: ${compact(m.type.getText(sf))}` : ""}`);
    }
  }
  return parts.join("\n") || "(class)";
}

const MAX_SURFACE = 4000;

/** A const's type, function signature, or full initializer (capped). */
function variableSurface(sf: ts.SourceFile, decl: ts.VariableDeclaration): string | null {
  const init = decl.initializer;
  if (decl.type) return `: ${compact(decl.type.getText(sf))}`;
  if (init && (ts.isArrowFunction(init) || ts.isFunctionExpression(init))) {
    return functionLikeSignature(sf, init);
  }
  const wrapped = wrappedFunction(init);
  if (wrapped) return functionLikeSignature(sf, wrapped);
  if (!init) return null;
  const text = `= ${compact(init.getText(sf))}`;
  return text.length > MAX_SURFACE ? `${text.slice(0, MAX_SURFACE)}…` : text;
}

/**
 * The function a call wraps, for exports like `queryWrapper(async (…) => …)`
 * or `createHandler(async (req, res) => …)`: its own signature is the contract.
 */
function wrappedFunction(init: ts.Expression | undefined): ts.ArrowFunction | ts.FunctionExpression | undefined {
  if (!init || !ts.isCallExpression(init)) return undefined;
  const fns = init.arguments.filter(
    (a): a is ts.ArrowFunction | ts.FunctionExpression => ts.isArrowFunction(a) || ts.isFunctionExpression(a),
  );
  return fns.length === 1 ? fns[0] : undefined;
}

/** 1-based first and last line of a statement (after its leading comments). */
function lines(sf: ts.SourceFile, node: ts.Node): { line: number; endLine: number } {
  return {
    line: sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1,
    endLine: sf.getLineAndCharacterOfPosition(node.getEnd()).line + 1,
  };
}

/** Drop a member's own JSDoc so documentation edits don't read as contract changes. */
function withoutJsdoc(text: string): string {
  return text.replace(/^\s*\/\*\*[\s\S]*?\*\/\s*/, "");
}

function enumSignature(sf: ts.SourceFile, node: ts.EnumDeclaration): string {
  const members = node.members
    .slice(0, 8)
    .map((m) => m.name.getText(sf))
    .join(", ");
  const more = node.members.length > 8 ? ", …" : "";
  return `{ ${members}${more} }`;
}

/** Collapse whitespace so signatures stay one-line in UI/diffs. */
function compact(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}
