import { describe, it, expect } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  resolveOffshootInitContext,
  makeOffshootLineReplace,
} from "./offshoot.ts";

function makeProduct(): string {
  const root = mkdtempSync(path.join(tmpdir(), "offshoot-"));
  mkdirSync(path.join(root, "service", "db"), { recursive: true });
  writeFileSync(
    path.join(root, "service", "db", "package.json"),
    JSON.stringify({ name: "@acme/shop-db" }, null, 2),
  );
  writeFileSync(
    path.join(root, "package.json"),
    JSON.stringify({ name: "@acme/root" }, null, 2),
  );
  return root;
}

describe("resolveOffshootInitContext", () => {
  it("names the offshoot after the parent layer's product and places it beside service/", () => {
    const root = makeProduct();
    const context = resolveOffshootInitContext({
      cwd: root,
      offshootName: "dossier",
      layer: "db",
    });
    expect(context.offshootPackageName).toBe("@acme/shop-dossier-db");
    expect(context.productName).toBe("shop");
    expect(context.parentDir).toBe(path.join(root, "service", "db"));
    expect(context.targetDir).toBe(path.join(root, "dossier", "db"));
  });
});

describe("makeOffshootLineReplace", () => {
  it("remaps golden package names and Pascal tokens onto the product", () => {
    const root = makeProduct();
    const context = resolveOffshootInitContext({
      cwd: root,
      offshootName: "dossier",
      layer: "db",
    });
    const replace = makeOffshootLineReplace(context);
    expect(replace('"@saflib/base-__offshoot-name__-db": "*"')).toBe(
      '"@acme/shop-dossier-db": "*"',
    );
    expect(replace('import "@saflib/base-db";')).toBe(
      'import "@acme/shop-db";',
    );
    expect(replace("Base__OffshootName__Schema")).toBe("ShopDossierSchema");
  });
});
