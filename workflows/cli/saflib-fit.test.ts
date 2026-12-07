import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import type { DbKey } from "@saflib/drizzle";
import { workflowsDbManager } from "@saflib/workflows-db/instances";
import { resolveRef } from "@saflib/git/refs/resolve-ref";
import { previewRun, isMechanicalPreviewFailure } from "@saflib/workflows";
import { registry } from "./registry.ts";

/**
 * saflib's own packages take the standard workflows the way a product's do
 * (see saflib/plans/workflows-fit.md). This runs each workflow's mechanical
 * steps (copy, transform-file, cd: what `saf-workflow validate` checks)
 * against every saflib package of the kind it targets, so a missing WORKFLOW
 * AREA or a layout drift fails here instead of in the next agent's run.
 *
 * Packages are found by name (`*-db`, `*-spec`, ...), so a new package is
 * checked as soon as it exists. Exclude one only with a reason.
 */

const repoRoot = execFileSync("git", ["rev-parse", "--show-toplevel"], {
  cwd: import.meta.dirname,
  encoding: "utf8",
}).trim();

function packagesWithSuffix(suffix: string, extra: string[] = []): string[] {
  const listed = execFileSync("git", ["ls-files", `*-${suffix}/package.json`], {
    cwd: repoRoot,
    encoding: "utf8",
  })
    .split("\n")
    .filter(Boolean)
    .map((file) => path.dirname(file))
    // Templates and fixtures aren't packages anyone adds to.
    .filter((dir) => !dir.startsWith("base/") && !dir.includes("fixtures") && !dir.includes("templates"));
  return [...listed, ...extra].sort();
}

/** Packages a workflow doesn't apply to, and why. */
const EXCLUDED: Record<string, Record<string, string>> = {
  "vue/add-library-page": {
    "dev-site/dev-site-vue": "the dev site's app code (no strings aggregate), not a vue/init-library package",
    "errors/errors-vue": "a components package (index.ts barrel, no strings aggregate), not a vue/init-library package",
  },
};

interface Check {
  workflowId: string;
  input: Record<string, unknown>;
  packages: string[];
}

const dbs = packagesWithSuffix("db", ["workflows/db"]);
const specs = packagesWithSuffix("spec", ["workflows/spec"]);
const https = packagesWithSuffix("http", ["workflows/http"]);

const checks: Check[] = [
  { workflowId: "drizzle/add-query", input: { path: "./queries/fit-check/get.ts" }, packages: dbs },
  { workflowId: "drizzle/update-schema", input: { path: "./schemas/fit-check.ts" }, packages: dbs },
  {
    workflowId: "openapi/route",
    input: { path: "./routes/fit-check/list.yaml", urlPath: "/fit-check", method: "get" },
    packages: specs,
  },
  { workflowId: "openapi/schema", input: { name: "fit-check" }, packages: [...specs, ...packagesWithSuffix("objects")] },
  { workflowId: "express/add-handler", input: { path: "./handlers/fit-check/list.ts" }, packages: https },
  {
    workflowId: "sdk/add-query",
    input: { path: "./requests/fit-check/list.ts", urlPath: "/fit-check", method: "get" },
    packages: packagesWithSuffix("sdk", ["workflows/sdk"]),
  },
  { workflowId: "vue/add-library-page", input: { name: "fit-check" }, packages: packagesWithSuffix("vue") },
];

describe("saflib packages take the standard workflows", () => {
  let dbKey: DbKey;
  let baseHash: string;

  beforeAll(() => {
    dbKey = workflowsDbManager.connect();
    const { result, error } = resolveRef(repoRoot, "HEAD");
    if (error) throw error;
    baseHash = result!;
  });

  afterAll(() => {
    workflowsDbManager.disconnect(dbKey);
  });

  for (const check of checks) {
    const excluded = EXCLUDED[check.workflowId] ?? {};
    const packages = check.packages.filter((dir) => !(dir in excluded));

    it.each(packages)(`${check.workflowId} in %s`, async (dir) => {
      const definition = registry.find((w) => w.id === check.workflowId);
      expect(definition, `${check.workflowId} is registered`).toBeDefined();
      const cwd = path.join(repoRoot, dir);
      expect(existsSync(path.join(cwd, "package.json"))).toBe(true);

      const result = await previewRun(dbKey, definition!, check.input, { repoRoot, baseHash, cwd });
      const failures = result.entries
        .filter(isMechanicalPreviewFailure)
        .map((e) => `${e.kind} (${e.workflowId}, step ${e.stepIndex}): ${e.reason}`);
      expect(failures).toEqual([]);
    });
  }

  it("names only packages that exist in its exclusions", () => {
    for (const dirs of Object.values(EXCLUDED)) {
      for (const dir of Object.keys(dirs)) {
        expect(existsSync(path.join(repoRoot, dir, "package.json")), dir).toBe(true);
      }
    }
  });
});

/**
 * Specs whose routes have no `-sdk` package beside them, and why. The ones
 * whose queries live in a Vue package should move to one (as dev-site-sdk
 * did) so a route's request sits with its spec and handler.
 */
const SPECS_WITHOUT_SDK: Record<string, string> = {
  "cron/cron-spec": "queries are in cron-vue/internal/requests/queries.ts; move to cron-sdk",
  "email/email-spec": "queries are in email-vue/internal/requests/queries.ts; move to email-sdk",
  "jobs/jobs-spec": "queries are in jobs-vue/internal/requests/queries.ts; move to jobs-sdk",
  "ops/ops-spec": "queries are in ops-vue/internal/requests/queries.ts; move to ops-sdk",
  "node-log/node-log-spec": "dev-only log tail, read by @saflib/vue's devtools panel with plain fetch",
  "node-metrics/node-metrics-spec": "scraped by Prometheus; no browser client",
};

/**
 * `routes/<group>/<op>.yaml`, `handlers/<group>/<op>.ts` and
 * `requests/<group>/<op>.ts` within a feature share names, so a request leads
 * to its route and its handler (see express/docs/03-routes.md).
 */
describe("specs, handlers and SDK requests mirror each other", () => {
  /** `<group>/<op>` for each file two levels under `dir`, leaving out helpers, tests, fakes and group routers. */
  function operations(dir: string, ext: string): string[] {
    if (!existsSync(dir)) return [];
    const ops: string[] = [];
    for (const group of readdirSync(dir, { withFileTypes: true })) {
      if (!group.isDirectory()) continue;
      for (const file of readdirSync(path.join(dir, group.name))) {
        if (!file.endsWith(ext) || file.startsWith("_") || file.startsWith("index.")) continue;
        if (/\.(test|fake|fakes|integration\.test)\.ts$/.test(file) || file === "mocks.ts") continue;
        ops.push(`${group.name}/${file.slice(0, -ext.length)}`);
      }
    }
    return ops.sort();
  }

  /** Files directly in `dir` other than `_helpers` and `index` routers: each belongs in a `<group>/` folder. */
  function looseFiles(dir: string): string[] {
    if (!existsSync(dir)) return [];
    return readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isFile() && /\.tsx?$/.test(e.name) && !e.name.startsWith("_") && !e.name.startsWith("index."))
      .map((e) => e.name);
  }

  /** The sibling package of `spec` with the other layer, e.g. `audit/audit-spec` → `audit/audit-http`. */
  function sibling(spec: string, layer: string): string | undefined {
    const dir = spec.endsWith("-spec") ? `${spec.slice(0, -"spec".length)}${layer}` : path.join(path.dirname(spec), layer);
    return existsSync(path.join(repoRoot, dir, "package.json")) ? dir : undefined;
  }

  it.each(specs)("%s: every route is routes/<group>/<op>.yaml", (spec) => {
    const routes = path.join(repoRoot, spec, "routes");
    const loose = existsSync(routes)
      ? readdirSync(routes).filter((f) => f.endsWith(".yaml"))
      : [];
    expect(loose).toEqual([]);
  });

  it.each(specs.filter((s) => sibling(s, "http")))("%s: handlers match routes", (spec) => {
    const routes = operations(path.join(repoRoot, spec, "routes"), ".yaml");
    const handlers = operations(path.join(repoRoot, sibling(spec, "http")!, "handlers"), ".ts");
    expect(handlers).toEqual(routes);
  });

  it.each(specs.filter((s) => sibling(s, "http")))("%s: handlers/ holds only route groups and _helpers at its top", (spec) => {
    expect(looseFiles(path.join(repoRoot, sibling(spec, "http")!, "handlers"))).toEqual([]);
  });

  it.each(specs.filter((s) => sibling(s, "sdk")))("%s: requests/ holds only route groups and _helpers at its top", (spec) => {
    expect(looseFiles(path.join(repoRoot, sibling(spec, "sdk")!, "requests"))).toEqual([]);
  });

  it.each(specs.filter((s) => !(s in SPECS_WITHOUT_SDK)))("%s: has an SDK package beside it", (spec) => {
    const routes = operations(path.join(repoRoot, spec, "routes"), ".yaml");
    if (routes.length) expect(sibling(spec, "sdk")).toBeDefined();
  });

  it("lists only specs that still have no SDK in SPECS_WITHOUT_SDK", () => {
    expect(Object.keys(SPECS_WITHOUT_SDK).filter((s) => !specs.includes(s) || sibling(s, "sdk"))).toEqual([]);
  });

  it.each(specs.filter((s) => sibling(s, "sdk")))("%s: every SDK request has a route", (spec) => {
    const routes = new Set(operations(path.join(repoRoot, spec, "routes"), ".yaml"));
    const requests = operations(path.join(repoRoot, sibling(spec, "sdk")!, "requests"), ".ts");
    expect(requests.filter((r) => !routes.has(r))).toEqual([]);
  });
});
