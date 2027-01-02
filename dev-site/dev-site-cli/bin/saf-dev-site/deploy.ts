import type { Command } from "commander";
import { createInterface } from "node:readline/promises";
import type { DeployMessage, DeployPlan } from "@saflib/dev-site-runner/lib/deploy-messages";
import { goAhead } from "../../src/go-ahead.ts";
import { CancelledError, deployRepo } from "../../src/deploy-repo.ts";
import { reviewSite, siteUrl } from "../../src/review-site.ts";

/** `deploy`: compare with production, ask, then release what differs. */
export const addDeployCommand = (program: Command) => {
  program
    .command("deploy")
    .description(
      "Deploy this repository's main branch as it is on origin, or a reviewed branch, from a clean checkout with your git-ignored secrets: asks, compares each deploy package with production, shows what would change and what to know first (work it would take out, migrations), and once you say yes, runs `saf-deploy release` for those that differ, the platform first.",
    )
    .option("--branch <branch>", "A branch to deploy, rather than the main one")
    .option("--commit <sha>", "With --branch: its head as you reviewed it; refused if it has moved on. Default: the one it has now")
    .option("--repo <name>", "What the dev site calls this repository, when it isn't its own (e.g. @shop)")
    .option("--url <url>", "The dev site the branch is reviewed on (default $DEV_SITE_URL or http://localhost:3099)")
    .action(async (options: { branch?: string; commit?: string; repo?: string; url?: string }) => {
      const stop = new AbortController();
      const cancel = () => {
        if (stop.signal.aborted) return;
        console.log("Cancelling. If production is being changed right now, that finishes first.");
        stop.abort(new CancelledError("Cancelled. Nothing was deployed."));
      };
      process.on("SIGTERM", cancel);
      process.on("SIGINT", cancel);
      // The runner has gone, so nobody is left to say yes.
      process.on("disconnect", cancel);

      // Production itself, whatever else the terminal was set up for.
      delete process.env.SAF_DEPLOY_TARGET;
      const tell = (message: DeployMessage) => new Promise<void>((resolve) => {
        if (!process.send) return resolve();
        process.send(message, undefined, undefined, () => resolve());
      });
      try {
        const result = await deployRepo({
          repo: process.cwd(),
          branch: options.branch ? { name: options.branch, commit: options.commit, site: reviewSite(siteUrl(options), options.repo, options.branch) } : null,
          log: (line) => console.log(line),
          signal: stop.signal,
          confirmCompare: async (comparison) => {
            const yes = process.send ? goAhead(stop.signal) : askInTerminal(`\nConnect to ${comparison.servers.join(" and ")} with your SSH key, to compare? Nothing is changed. [y/N] `, stop.signal);
            await tell({ type: "compare", comparison });
            await yes;
          },
          confirm: async (plan) => {
            console.log(describePlan(plan));
            const yes = process.send ? goAhead(stop.signal) : askInTerminal("\nDeploy it to production? Your SSH key is asked for again. [y/N] ", stop.signal);
            await tell({ type: "plan", plan });
            await yes;
          },
        });
        await tell({ type: "deployed", ...result });
      } catch (error) {
        if (error instanceof CancelledError) await tell({ type: "cancelled" });
        throw error;
      } finally {
        process.off("disconnect", cancel);
        // Or it would keep this process going.
        if (process.connected) process.disconnect?.();
      }
    });
};

function describePlan(plan: DeployPlan): string {
  return [
    "\nThis would deploy:",
    ...plan.deploys.map(({ dir, changes, from }) => `  ${dir}: ${changes.join(", ")}${from ? ` (now at ${from.slice(0, 9)})` : ""}`),
    ...plan.warnings.map((warning) => `\n! ${warning}`),
  ].join("\n");
}

async function askInTerminal(question: string, signal: AbortSignal): Promise<void> {
  if (!process.stdin.isTTY) throw new Error("There's nobody to ask. Run this in a terminal, or deploy from the dev site. Nothing was deployed.");
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    const answer = await rl.question(question, { signal });
    if (!/^y(es)?$/i.test(answer.trim())) throw new Error("Nothing was deployed.");
  } finally {
    rl.close();
  }
}
