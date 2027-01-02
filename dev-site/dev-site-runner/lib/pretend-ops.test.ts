import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it, onTestFinished } from "vitest";
import { startPretendOps } from "./pretend-ops.ts";
import { createPretendProduct } from "./pretend-runner.ts";

it("has products that answer, and one that's down", async () => {
  const dir = mkdtempSync(path.join(tmpdir(), "pretend-ops-"));
  const shop = path.join(dir, "shop");
  createPretendProduct(shop);
  const ops = await startPretendOps({ opsDir: path.join(dir, "ops"), shop });
  onTestFinished(() => {
    ops.close();
    rmSync(dir, { recursive: true, force: true });
  });
  const { products } = JSON.parse(readFileSync(path.join(dir, "ops/products.json"), "utf8")) as { products: { repo: string; api: string }[] };
  const answers = await Promise.all(products.map(async ({ repo, api }) => [repo, (await fetch(`${api}/ops/digest`)).status, (await fetch(`${api}/ops/deploys?limit=1`)).status]));
  expect(answers).toEqual([["shop", 200, 200], ["shop", 200, 200], ["forum", 502, 502]]);
});
