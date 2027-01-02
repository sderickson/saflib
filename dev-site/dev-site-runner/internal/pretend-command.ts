/**
 * Stands in for `saf-dev-site review land` and `deploy` in
 * `npm run dev-site:try`: says and asks what they would, and does nothing.
 * Arguments: `land` or `deploy`, `--repo`, `--branch`, and `--fail`.
 */
import { execFileSync } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { parseArgs } from "node:util";
import { GO_AHEAD, type DeployMessage } from "../lib/deploy-messages.ts";
import type { LandMessage, LandStep } from "../lib/land-messages.ts";

const { values, positionals } = parseArgs({ allowPositionals: true, options: { repo: { type: "string" }, branch: { type: "string" }, fail: { type: "boolean" } } });
const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8" }).trim();

/** Long enough to see each screen. */
const SHORT_MS = 1500;
const CI_MS = 8000;

process.on("SIGTERM", () => {
  console.log("Cancelled.");
  if (positionals[0] === "deploy") process.send!({ type: "cancelled" } satisfies DeployMessage, () => process.exit(1));
  else process.exit(1);
});

const send = (message: LandMessage | DeployMessage) => new Promise<void>((resolve) => process.send!(message, undefined, undefined, () => resolve()));
const goAhead = () => new Promise<void>((resolve) => process.once("message", (message) => message === GO_AHEAD && resolve()));

async function land(branch: string) {
  const commit = git("rev-parse", branch);
  const commits = git("log", "--format=%H %s", `main..${branch}`).split("\n").filter(Boolean).map((line) => ({ hash: line.slice(0, 40), subject: line.slice(41) }));
  const step: LandStep = { action: "sign-in", repository: `pretend/${values.repo?.slice(1) ?? "saflib"}`, branch: `${branch}-squashed`, base: "main", commit, commits: [], checks: [], pull_request: null };
  const ask = async (next: Partial<LandStep>) => {
    const yes = goAhead();
    await send({ type: "step", step: { ...step, ...next } });
    await yes;
    await sleep(SHORT_MS);
  };
  const pull_request = `https://github.com/${step.repository}/pull/1`;
  await sleep(SHORT_MS);
  await ask({});
  console.log("Publishing, so each PR is its branch's current squash");
  await ask({ action: "push", commits });
  console.log(`  Push: created\n  Opened ${pull_request}\n  waiting for CI to start`);
  await sleep(CI_MS);
  console.log(`  CI passed on ${pull_request} (2 checks)`);
  await ask({ action: "merge", commits, checks: ["unit-tests", "build"], pull_request });
  if (values.fail) throw new Error("Your SSH key wasn't used: nobody approved it in time. Nothing was merged. Land it again when you're ready.");
  console.log(`  Merged ${pull_request}\nLanded, or it would have if this were real.`);
}

async function deploy() {
  const commit = git("rev-parse", values.branch ?? "main");
  console.log(`Checking what ${values.branch ?? "main"} (${commit.slice(0, 9)}) changes in production`);
  const servers = ["root@pretend.example"];
  const compare = goAhead();
  await send({ type: "compare", comparison: { commit, servers } });
  await compare;
  await sleep(SHORT_MS);
  const yes = goAhead();
  await send({
    type: "plan",
    plan: {
      commit,
      deploys: [{ dir: "deploy", changes: ["settings"], from: git("rev-parse", "main~1") }, { dir: "shop/deploy", changes: ["shop-http", "shop-web"], from: git("rev-parse", "main~1") }],
      servers,
      skipped: [],
      warnings: ["It changes a database, which going back to an earlier version doesn't undo: shop/db/migrations/0002_tags.sql."],
    },
  });
  await yes;
  for (const dir of ["deploy", "shop/deploy"]) {
    console.log(`\n== Deploying ${dir}`);
    await sleep(SHORT_MS * 2);
    if (values.fail && dir !== "deploy") throw new Error(`Deploying ${dir} failed: it isn't healthy. Deployed before it: deploy. Look at how production is doing before you try again.`);
  }
  console.log(`\nDeployed, or it would have if this were real.`);
  await send({ type: "deployed", commit, same: [`${git("rev-parse", "main~1")}-dirty`] });
}

try {
  await (positionals[0] === "deploy" ? deploy() : land(values.branch!));
} catch (error) {
  console.error((error as Error).message);
  process.exitCode = 1;
} finally {
  process.disconnect?.();
}
