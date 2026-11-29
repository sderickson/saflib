/**
 * One package at one commit, as review candidates: every export, CLI
 * command, route, spec schema, table, column, migration, test and
 * dependency, with the content a reviewer compares and a fingerprint of it.
 * Pure apart from the `readTexts` callback (YAML and SQL bodies).
 */
import { createHash } from "node:crypto";
import type { FileSpecialty } from "@saflib/imports";
import { isScaffoldTemplatePath, isTestSourcePath } from "#packages/classify.ts";
import { linkTestSubjects } from "#packages/link-test-subjects.ts";
import type { AnalyzedExport, AnalyzedTestCase } from "#facts/analyzed.ts";
import { specItems } from "./spec-items.ts";
import { reExportedNames, resolvePublicSurface } from "./public-surface.ts";
import type { ReviewItemKind, ReviewItemSide, ReviewSection } from "#branch/types.ts";

export interface SideInput {
  package_name: string;
  /** Repo-relative package directory. */
  directory: string;
  json: Record<string, unknown>;
  /** Repo-relative path → blob hash, for every file in the package. */
  files: Map<string, string>;
  /** Parsed facts for the package's source files, by path. */
  facts: Map<string, FileSpecialty>;
  /** Reads file texts (YAML, SQL) at this commit, by repo-relative path. */
  readTexts: (paths: string[]) => Map<string, string>;
}

export interface Candidate {
  kind: ReviewItemKind;
  section: ReviewSection;
  name: string;
  /** Matching key without the file; unique keys match first. */
  primary: string;
  /** Matching key with the file, for names that repeat in the package. */
  fallback: string;
  side: ReviewItemSide;
  parent?: string;
  /** Exports: declared file and name, to attach tests. */
  origin?: { file: string; name: string };
  /** Tests: the export they cover. */
  subject?: { file: string; name: string };
}

export function fingerprint(parts: Array<string | null | undefined>): string {
  return createHash("sha1").update(parts.map((p) => p ?? "").join("\0")).digest("hex").slice(0, 16);
}

function side(
  partial: Omit<ReviewItemSide, "fingerprint" | "entry_points" | "line" | "end_line" | "doc" | "kind"> &
    Partial<Pick<ReviewItemSide, "entry_points" | "line" | "end_line" | "doc" | "kind">>,
): ReviewItemSide {
  const s: ReviewItemSide = {
    file_path: partial.file_path,
    line: partial.line ?? null,
    end_line: partial.end_line ?? null,
    title: partial.title,
    body: partial.body,
    doc: partial.doc ?? null,
    kind: partial.kind ?? null,
    entry_points: partial.entry_points ?? [],
    fingerprint: "",
  };
  s.fingerprint = fingerprint([s.kind, s.title, s.body, s.doc, s.entry_points.join(",")]);
  return s;
}

const MAX_BODY = 20_000;
const cap = (text: string) => (text.length > MAX_BODY ? `${text.slice(0, MAX_BODY)}\n…` : text);

/** A package's docs: a README, or markdown under `docs/` (written or generated). */
export function isDocPath(relPath: string): boolean {
  return /^README\.md$/i.test(relPath) || /^docs\/.+\.md$/.test(relPath);
}

/** Pages `saf-docs generate` writes: the TypeDoc reference, CLI, env and workflow docs. */
export function isGeneratedDocPath(relPath: string): boolean {
  return /^docs\/(ref|cli|env|workflows)\//.test(relPath);
}

function baseName(path: string): string {
  return path.slice(path.lastIndexOf("/") + 1);
}

export function buildSide(input: SideInput): Candidate[] {
  const { package_name: pkg, directory, json } = input;
  const out: Candidate[] = [];
  const rel = (p: string) => (directory ? p.slice(directory.length + 1) : p);
  const sourceFiles = new Set(input.facts.keys());

  // Exports and their public surface.
  const surface = resolvePublicSurface(directory, json, sourceFiles, (f) => input.facts.get(f));
  const tableNames = new Map<string, string>();
  for (const [file, facts] of input.facts) {
    if (facts.kind === "sql-table") for (const t of facts.tables) tableNames.set(`${file}\0${t.exportName}`, t.tableName);
  }
  const analyzedExports: AnalyzedExport[] = [];
  const analyzedTests: AnalyzedTestCase[] = [];
  const testCandidates: Candidate[] = [];
  for (const [file, facts] of input.facts) {
    if (isScaffoldTemplatePath(file)) continue;
    if (isTestSourcePath(file, baseName(file))) {
      if (facts.kind === "test") {
        for (const t of facts.testCases) {
          analyzedTests.push({
            package_name: pkg,
            file_path: file,
            full_name: t.fullName,
            subject_name: null,
            subject_signature: null,
            subject_docstring: null,
            subject_file_path: null,
            subject_confidence: null,
          });
          const candidate: Candidate = {
            kind: "test",
            section: "behaviors",
            name: t.fullName,
            primary: `test:${pkg}:${t.fullName}`,
            fallback: `test:${pkg}:${rel(file)}:${t.fullName}`,
            side: side({ file_path: file, line: t.line ?? null, title: t.fullName, body: null }),
          };
          testCandidates.push(candidate);
          out.push(candidate);
        }
      }
      continue;
    }
    const pointers = reExportedNames(facts);
    const isVue = file.endsWith(".vue");
    for (const e of facts.exports) {
      if (pointers.has(e.name)) continue;
      analyzedExports.push({
        package_name: pkg,
        file_path: file,
        name: e.name,
        kind: e.kind,
        signature: e.signature,
        docstring: e.docstring,
      });
      const pub = surface.symbols.get(`${file}\0${e.name}`);
      const table = tableNames.get(`${file}\0${e.name}`);
      const display =
        isVue && e.name === "default"
          ? baseName(file)
          : isVue
            ? `${baseName(file)} › ${e.kind} ${e.name}`
            : pub && !pub.public_names.includes(e.name)
              ? `${pub.public_names[0]} (${e.name})`
              : e.name;
      out.push({
        kind: "export",
        section: pub ? "interface" : "internals",
        name: display,
        primary: `export:${pkg}:${isVue ? `${rel(file)}:` : ""}${e.name}`,
        fallback: `export:${pkg}:${rel(file)}:${e.name}`,
        // A component's props, emits and models sit under the component.
        ...(isVue && e.name !== "default" ? { parent: `export:${pkg}:${rel(file)}:default` } : {}),
        origin: { file, name: e.name },
        side: side({
          file_path: file,
          line: e.line ?? null,
          end_line: e.endLine ?? null,
          kind: table ? "table" : e.kind,
          // A table's definition is reviewed as data model; its export just points there.
          title: table ? `table ${table}` : e.signature,
          body: table ? null : (e.surface ?? e.signature),
          doc: e.doc ?? e.docstring,
          entry_points: pub?.entry_points ?? [],
        }),
      });
    }

    if (facts.kind === "sql-table") {
      for (const t of facts.tables) {
        const tableId = `table:${pkg}:${t.tableName}`;
        out.push({
          kind: "table",
          section: "data-model",
          name: t.tableName,
          primary: tableId,
          fallback: `table:${pkg}:${rel(file)}:${t.tableName}`,
          side: side({
            file_path: file,
            line: t.line ?? null,
            end_line: t.endLine ?? null,
            title: `${t.columns.length} columns`,
            body: t.columns.map((c) => `${c.sqlName}: ${c.definition ?? c.typeKind}`).join("\n"),
            doc: t.docstring,
          }),
        });
        for (const c of t.columns) {
          out.push({
            kind: "column",
            section: "data-model",
            name: `${t.tableName}.${c.sqlName}`,
            primary: `column:${pkg}:${t.tableName}.${c.sqlName}`,
            fallback: `column:${pkg}:${rel(file)}:${t.tableName}.${c.sqlName}`,
            parent: tableId,
            side: side({
              file_path: file,
              line: t.line ?? null,
              title: c.definition ?? c.typeKind,
              body: c.definition ?? c.typeKind,
              doc: c.docstring,
            }),
          });
        }
      }
    }
  }

  // Tests attach to the exports they cover.
  // linkTestSubjects keeps input order, so results line up with testCandidates.
  linkTestSubjects(analyzedTests, analyzedExports).forEach((t, i) => {
    if (t.subject_name && t.subject_file_path) testCandidates[i]!.subject = { file: t.subject_file_path, name: t.subject_name };
  });

  // CLI commands.
  const bin = json.bin;
  const bins: Array<[string, string]> =
    typeof bin === "string"
      ? [[pkg.split("/").pop()!, bin]]
      : bin && typeof bin === "object"
        ? Object.entries(bin as Record<string, unknown>).filter((e): e is [string, string] => typeof e[1] === "string")
        : [];
  for (const [name, target] of bins) {
    const file = directory ? `${directory}/${target.replace(/^\.\//, "")}` : target;
    out.push({
      kind: "cli",
      section: "interface",
      name,
      primary: `cli:${pkg}:${name}`,
      fallback: `cli:${pkg}:${name}`,
      side: side({ file_path: file, title: name, body: target }),
    });
  }

  // Dependencies (runtime).
  const deps = (json.dependencies ?? {}) as Record<string, string>;
  for (const [dep, version] of Object.entries(deps)) {
    out.push({
      kind: "dependency",
      section: "dependencies",
      name: dep,
      primary: `dep:${pkg}→${dep}`,
      fallback: `dep:${pkg}→${dep}`,
      side: side({ file_path: directory ? `${directory}/package.json` : "package.json", title: `${dep} ${version}`, body: version }),
    });
  }

  // Texts: docs, migrations and, for spec packages, YAML.
  const docFiles = [...input.files.keys()].filter((p) => isDocPath(rel(p)));
  const migrations = [...input.files.keys()].filter((p) => /\/migrations\/[^/]+\.sql$/.test(`/${rel(p)}`));
  const openapi = directory ? `${directory}/openapi.yaml` : "openapi.yaml";
  const yamlFiles = input.files.has(openapi)
    ? [...input.files.keys()].filter((p) => /\.ya?ml$/.test(p) && !rel(p).startsWith("dist/"))
    : [];
  const texts = input.readTexts([...docFiles, ...migrations, ...yamlFiles]);

  for (const path of docFiles) {
    out.push({
      kind: "doc",
      section: "docs",
      name: rel(path),
      primary: `doc:${pkg}:${rel(path)}`,
      fallback: `doc:${pkg}:${rel(path)}`,
      side: side({ file_path: path, title: rel(path), body: cap(texts.get(path) ?? ""), kind: isGeneratedDocPath(rel(path)) ? "generated" : "written" }),
    });
  }

  for (const path of migrations) {
    const sql = texts.get(path) ?? "";
    out.push({
      kind: "migration",
      section: "data-model",
      name: baseName(path),
      primary: `migration:${pkg}:${baseName(path)}`,
      fallback: `migration:${pkg}:${rel(path)}`,
      side: side({ file_path: path, title: baseName(path), body: cap(sql) }),
    });
  }

  if (yamlFiles.length) {
    const byRel = new Map(yamlFiles.map((p) => [rel(p), texts.get(p) ?? ""]));
    const { routes, schemas } = specItems(byRel);
    const repoPath = (p: string) => (directory ? `${directory}/${p}` : p);
    for (const r of routes) {
      const title = `${r.method} ${r.path}`;
      out.push({
        kind: "route",
        section: "interface",
        name: title,
        primary: `route:${pkg}:${title}`,
        fallback: `route:${pkg}:${r.operation_id}`,
        side: side({ file_path: repoPath(r.yaml_path), title: r.operation_id, body: cap(r.body), doc: r.summary }),
      });
    }
    for (const sc of schemas) {
      out.push({
        kind: "schema",
        section: "data-model",
        name: sc.name,
        primary: `schema:${pkg}:${sc.name}`,
        fallback: `schema:${pkg}:${sc.yaml_path}`,
        side: side({ file_path: repoPath(sc.yaml_path), title: sc.name, body: cap(sc.body), doc: sc.description }),
      });
    }
  }

  return out;
}
