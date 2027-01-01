import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import type { DbKey } from "@saflib/drizzle";
import { devSiteDb } from "@saflib/dev-site-db/instances";
import { bundleFiles } from "./bundle-files.ts";
import { bundleRoutes } from "./bundle-routes.ts";

const env = { ...process.env, GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@example.com", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@example.com" };

describe("bundleRoutes", () => {
  let dir: string;
  let dbKey: DbKey;
  const git = (...args: string[]) => execFileSync("git", args, { cwd: dir, encoding: "utf8", env }).trim();
  const write = (p: string, content: string) => {
    mkdirSync(path.dirname(path.join(dir, p)), { recursive: true });
    writeFileSync(path.join(dir, p), content);
  };

  beforeAll(() => {
    dir = mkdtempSync(path.join(tmpdir(), "bundle-routes-"));
    dbKey = devSiteDb.connect();
  });
  afterAll(() => {
    devSiteDb.disconnect(dbKey);
    rmSync(dir, { recursive: true, force: true });
  });

  it("brings a route's spec, handler and its test together, from the files the bundle touched", async () => {
    git("init", "--quiet", "-b", "main");
    write("package.json", JSON.stringify({ name: "root", private: true, workspaces: ["spec", "http"] }));
    write("spec/package.json", JSON.stringify({ name: "@x/spec", dependencies: { "@saflib/openapi": "*" } }));
    write("http/package.json", JSON.stringify({ name: "@x/http", dependencies: { "@saflib/express": "*", "@x/spec": "*" } }));
    write(
      "spec/openapi.yaml",
      'openapi: 3.1.0\ninfo: { title: t, version: "1" }\npaths:\n  /things:\n    post:\n      $ref: "./routes/things/create.yaml#/createThing"\n    get:\n      $ref: "./routes/things/list.yaml#/listThings"\n',
    );
    write("spec/routes/things/list.yaml", "listThings:\n  operationId: listThings\n  summary: List things\n  responses: {}\n");
    write("http/handlers/things/list.ts", "export const list = 1;\n");
    git("add", "-A");
    git("commit", "--quiet", "-m", "base");
    const base = git("rev-parse", "HEAD");
    write("spec/routes/things/create.yaml", "createThing:\n  operationId: createThing\n  summary: Make a thing\n  description: Makes one thing.\n  responses: {}\n");
    write("http/handlers/things/create.ts", "export const create = 1;\n");
    write("http/handlers/things/create.test.ts", 'describe("create", () => { it("makes one", () => {}); });\n');
    write("http/handlers/things/_helpers.ts", "export const h = 1;\n");
    git("add", "-A");
    git("commit", "--quiet", "-m", "create");
    const head = git("rev-parse", "HEAD");

    const packages = [
      { package_name: "@x/spec", directory: "spec" },
      { package_name: "@x/http", directory: "http" },
    ];
    const files = bundleFiles(dir, [head], base, head, packages);
    const { result, error } = await bundleRoutes(dbKey, { repo_root: dir }, head, files);
    expect(error).toBeUndefined();
    expect(result!.map((r) => [r.method, r.path, r.operation_id, r.summary, r.files])).toEqual([
      ["POST", "/things", "createThing", "Make a thing", ["spec/routes/things/create.yaml", "http/handlers/things/create.ts", "http/handlers/things/create.test.ts"]],
    ]);
    expect(result![0]!.description).toBe("Makes one thing.");
  });
});
