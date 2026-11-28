/**
 * What a package exposes: the source files its `package.json` exports reach
 * (globs expanded). The reference documents these and nothing else, so a
 * component or module that isn't exported doesn't get a page.
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import { collectPublicExportRepoPaths } from "@saflib/monorepo/exports";

/** Exported source files, relative to the package (`pages/UsersAsync.vue`, `src/index.ts`). */
export function publicSourceFiles(packageDir: string): string[] {
  return collectPublicExportRepoPaths(packageDir, "").filter((p) => /\.(ts|tsx|vue)$/.test(p) && !p.endsWith(".d.ts"));
}

/**
 * Exported Vue components (absolute paths): `.vue` export targets, plus
 * components an exported module re-exports (`export { default as X } from
 * "./X.vue"`, or imported and exported by name) for packages that still have
 * an entry module.
 */
export function publicVueComponentFiles(packageDir: string): string[] {
  const out = new Set<string>();
  for (const rel of publicSourceFiles(packageDir)) {
    const abs = join(packageDir, rel);
    if (rel.endsWith(".vue")) {
      out.add(abs);
      continue;
    }
    for (const file of reExportedVueFiles(abs)) out.add(file);
  }
  return [...out].sort();
}

/** `.vue` files a module re-exports, resolved relative to it. */
export function reExportedVueFiles(modulePath: string): string[] {
  const source = readFileSync(modulePath, "utf-8");
  const exported = new Set<string>();
  for (const m of source.matchAll(/export\s*\{([^}]*)\}(?!\s*from)/g)) {
    for (const part of m[1]!.split(",")) {
      const name = part.replace(/^\s*type\s+/, "").split(/\s+as\s+/)[0]!.trim();
      if (name) exported.add(name);
    }
  }
  const files: string[] = [];
  const add = (spec: string) => {
    if (!spec.startsWith(".")) return;
    const abs = normalize(join(dirname(modulePath), spec));
    if (existsSync(abs)) files.push(abs);
  };
  for (const m of source.matchAll(/export\s*\{\s*default\s+as\s+\w+\s*\}\s*from\s*["']([^"']+\.vue)["']/g)) add(m[1]!);
  for (const m of source.matchAll(/import\s+(\w+)\s+from\s*["']([^"']+\.vue)["']/g)) {
    if (exported.has(m[1]!)) add(m[2]!);
  }
  return files;
}

/**
 * The specifier a consumer imports `relFile` by (`@scope/pkg/pages/UsersAsync.vue`),
 * from the export that reaches it; null when only an entry module re-exports it.
 */
export function importSpecifierFor(packageDir: string, packageName: string, relFile: string): string | null {
  const exportsField = (JSON.parse(readFileSync(join(packageDir, "package.json"), "utf-8")) as { exports?: unknown }).exports;
  if (!exportsField || typeof exportsField !== "object") return null;
  const target = `./${relFile}`;
  for (const [key, value] of Object.entries(exportsField as Record<string, unknown>)) {
    if (typeof value !== "string") continue;
    const sub = (k: string) => (k === "." ? packageName : `${packageName}/${k.slice(2)}`);
    if (!value.includes("*")) {
      if (value === target) return sub(key);
      continue;
    }
    const [pre, post] = value.split("*") as [string, string];
    if (target.startsWith(pre) && target.endsWith(post) && target.length > pre.length + post.length) {
      return sub(key.replace("*", target.slice(pre.length, target.length - post.length)));
    }
  }
  return null;
}
