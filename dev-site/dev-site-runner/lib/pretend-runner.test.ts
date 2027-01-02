import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it, onTestFinished, vi } from "vitest";
import { createPretendProduct, startPretendRunner } from "./pretend-runner.ts";
import { RunnerClient } from "./runner-client.ts";

const WAIT = { timeout: 15_000, interval: 50 };

it("goes through the steps of landing, and waits for each yes", async () => {
  const dir = mkdtempSync(path.join(tmpdir(), "pretend-"));
  const shop = path.join(dir, "shop");
  const { branch } = createPretendProduct(shop);
  const runner = await startPretendRunner({ addressDir: dir, repos: { shop } });
  onTestFinished(async () => {
    await runner.close();
    rmSync(dir, { recursive: true, force: true });
  });
  const client = new RunnerClient(dir);
  const waits = (action: string) => vi.waitFor(async () => {
    const { step } = (await client.landings()).landings[0]!;
    expect(step?.action).toBe(action);
    return step!;
  }, WAIT);

  const commit = execFileSync("git", ["rev-parse", branch], { cwd: shop, encoding: "utf8" }).trim();
  await client.land({ target: "shop", branch, commit });
  const push = await waits("push");
  expect(push.commits.map(({ subject }) => subject)).toEqual(["Say how tags work", "Add tags to products"]);
  await client.cancelLanding({ target: "shop", branch });
  await vi.waitFor(async () => expect((await client.landings()).landings[0]!.status).toBe("cancelled"), WAIT);

  await client.deploy({ target: "shop", branch: null });
  const deployWaits = (shown: object) => vi.waitFor(async () => expect((await client.deployments()).deployments[0]).toMatchObject({ status: "waiting", ...shown }), WAIT);
  await deployWaits({ comparison: { servers: ["root@pretend.example"] }, plan: null });
  const { commit: main } = (await client.deployments()).deployments[0]!.comparison!;
  await client.confirmDeployment({ target: "shop", action: "compare", commit: main });
  await deployWaits({ comparison: null, plan: { commit: main, skipped: [] } });
}, 40_000);
