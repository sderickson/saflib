/**
 * The API routes a review bundle touched, each with its parts across
 * packages (spec, handler and its tests, SDK request), so the review can
 * show a route as one thing instead of files scattered over three packages.
 */
import { execFileSync } from "node:child_process";
import { gitDirEnv } from "@saflib/git/refs/git-dir-env";
import { parse as parseYaml } from "yaml";
import type { DbKey } from "@saflib/drizzle";
import type { ReturnsError } from "@saflib/utils";
import type { GitCommandError } from "@saflib/git/errors/git-command-error";
import {
  loadPackageManifests,
  manifestByPackageName,
  specPackageNamesFromDeps,
} from "@saflib/review/packages/package-manifests";
import { assemblePackageSpecInventory } from "../checkout/assemble-package-spec-inventory.ts";
import type { BundleFile } from "./bundle-files.ts";

/** One route a bundle touched (matches the spec's `review-bundle-route`). */
export interface BundleRoute {
  operation_id: string;
  method: string;
  path: string;
  summary: string | null;
  description: string | null;
  spec_package: string;
  files: string[];
  request_schemas: string[];
  response_schemas: string[];
  used_by: Array<{ package_name: string; repo_path: string }>;
}

/** The operation's `description` in its route file at `rev`, if it has one. */
function operationDescription(repoRoot: string, rev: string, yamlPath: string, operationId: string): string | null {
  try {
    const doc = parseYaml(execFileSync("git", ["show", `${rev}:${yamlPath}`], { cwd: repoRoot, encoding: "utf8", env: { ...process.env, ...gitDirEnv(repoRoot) } })) as Record<string, { description?: unknown }>;
    const d = doc?.[operationId]?.description;
    return typeof d === "string" ? d.trim() : null;
  } catch {
    return null;
  }
}

const join = (dir: string, rel: string) => (dir ? `${dir}/${rel}` : rel);

/** `handlers/a/b.test.ts` and `handlers/a/b.enqueue.test.ts` test the handler `handlers/a/b.ts`. */
function testsHandler(testPath: string, handlerPath: string): boolean {
  const prefix = handlerPath.replace(/\.tsx?$/, "");
  return testPath.startsWith(`${prefix}.`) && /\.test\.tsx?$/.test(testPath);
}

/**
 * The routes, among the spec packages the bundle's files are in or serve
 * (an http or sdk package's spec), with any file in the bundle: matched the
 * way the checkout's route view matches them (see
 * {@link assemblePackageSpecInventory}), at `head`. Each lists the bundle's
 * files that make it up, spec first; routes come in spec order.
 */
export async function bundleRoutes(
  dbKey: DbKey,
  target: { repo_root: string; product_root?: string },
  head: string,
  files: BundleFile[],
): Promise<ReturnsError<BundleRoute[], GitCommandError>> {
  const manifests = loadPackageManifests(target.repo_root, head);
  if (manifests.error) return { error: manifests.error };
  const byName = manifestByPackageName(manifests.result);
  const specs = new Set<string>();
  for (const name of new Set(files.map((f) => f.package_name).filter((n): n is string => !!n))) {
    const m = byName.get(name);
    if (m?.kind === "spec") specs.add(name);
    else if (m?.kind === "http" || m?.kind === "sdk") for (const s of specPackageNamesFromDeps(byName, m)) specs.add(s);
  }

  const inBundle = new Set(files.map((f) => f.path));
  const routes: BundleRoute[] = [];
  for (const spec of [...specs].sort()) {
    const dir = byName.get(spec)!.directory;
    const inventory = await assemblePackageSpecInventory(dbKey, head, spec, { repo_root: target.repo_root, product_root: target.product_root });
    if (inventory.error) return { error: inventory.error };
    for (const op of inventory.result.entities.flatMap((e) => e.operations)) {
      const handler = op.handler?.repo_path ?? null;
      const parts = [
        join(dir, op.yaml_path),
        handler,
        ...(handler ? files.map((f) => f.path).filter((p) => testsHandler(p, handler)) : []),
        op.request?.repo_path ?? null,
        op.fake?.repo_path ?? null,
      ].filter((p): p is string => !!p && inBundle.has(p));
      if (!parts.length) continue;
      const yamlPath = join(dir, op.yaml_path);
      routes.push({
        operation_id: op.operation_id,
        method: op.method.toUpperCase(),
        path: op.path,
        summary: op.summary,
        description: operationDescription(target.repo_root, head, yamlPath, op.operation_id),
        spec_package: spec,
        files: [...new Set(parts)],
        request_schemas: op.request_schemas,
        response_schemas: op.response_schemas,
        used_by: op.used_by.map((u) => ({ package_name: u.package_name, repo_path: u.repo_path })),
      });
    }
  }
  return { result: routes };
}
