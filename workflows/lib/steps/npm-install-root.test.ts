import { describe, expect, it } from "vitest";
import { mkdirSync, mkdtempSync, realpathSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { npmInstallInvocation } from "./npm-install-root.ts";

/** A product with saflib inside it, each a workspace root, and a package in saflib. */
function layout() {
  const product = realpathSync(mkdtempSync(path.join(tmpdir(), "npm-root-")));
  const saflib = path.join(product, "saflib");
  const pkg = path.join(saflib, "env");
  mkdirSync(pkg, { recursive: true });
  writeFileSync(path.join(product, "package.json"), JSON.stringify({ workspaces: ["saflib/**"] }));
  writeFileSync(path.join(saflib, "package.json"), JSON.stringify({ workspaces: ["env"] }));
  writeFileSync(path.join(pkg, "package.json"), JSON.stringify({ name: "@x/env" }));
  return { product, saflib, pkg };
}

describe("npmInstallInvocation", () => {
  it("installs a named package from the outermost root, scoped to the package", () => {
    const { product, pkg } = layout();
    expect(npmInstallInvocation("npm", ["install", "@saflib/env"], pkg)).toEqual({
      cwd: product,
      args: ["install", "@saflib/env", "--workspace", "saflib/env"],
    });
  });

  it("runs a bare install from the outermost root", () => {
    const { product, saflib } = layout();
    expect(npmInstallInvocation("npm", ["install"], saflib)).toEqual({ cwd: product, args: ["install"] });
  });

  it("leaves other commands, explicit workspaces, and a root of its own alone", () => {
    const { product, pkg } = layout();
    expect(npmInstallInvocation("npm", ["run", "test"], pkg)).toEqual({ cwd: pkg, args: ["run", "test"] });
    expect(npmInstallInvocation("npm", ["install", "x", "-w", "saflib/env"], pkg).args).toEqual(["install", "x", "-w", "saflib/env"]);
    expect(npmInstallInvocation("npm", ["install"], product)).toEqual({ cwd: product, args: ["install"] });
  });
});
