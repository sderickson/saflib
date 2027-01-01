import type { Command } from "commander";
import { createInterface } from "node:readline/promises";
import { spawnSync } from "node:child_process";
import { setTimeout } from "node:timers/promises";
import { landReview, type CiFailure, type CiFailureChoice, type LandCheck } from "../../../src/review-land.ts";
import { signInToGithub } from "../../../src/github-token.ts";
import { findGithubTokenRef } from "../../../src/products.ts";
import { landBranch } from "../../../src/land-branch.ts";
import { siteUrl, reviewSite, submoduleSites } from "../../../src/review-site.ts";

/** `review land`: check, wait for CI and merge the branch's PRs, submodules first. */
export const addReviewLandCommand = (review: Command) => {
  review
    .command("land")
    .description(
      "Merge the branch's PRs, on this machine with your git and gh: publish (so each PR is the current squash), run the local checks for the repos with changes, wait for CI on every PR, wait for your approval on the Review page of the head that was published (with a notification and a sound), then push a merge commit for each, submodules first, repointing this repository at each submodule's merge and waiting for its CI again (unless the merge has exactly the files CI checked). Nothing merges unless every check passed or you chose to skip a failure (in a terminal, a CI failure asks: retry, skip or quit); each merge is pinned to the commit checked. Then both checkouts go back to the base branch.",
    )
    .option("--url <url>", "This repo's dev site (default $DEV_SITE_URL or http://localhost:3099)")
    .option(
      "--submodule <path[=url]>",
      "Land this submodule first (repeatable): reviewed on this repository's dev site, or path=url for its own",
      (v: string, acc: string[]) => [...acc, v],
      [] as string[],
    )
    .option(
      "--check <command>",
      'A local check, run from the repository root (repeatable). "<repo>: <command>" runs it only when that repo has changes (`.` for this one, or a submodule\'s path).',
      (v: string, acc: string[]) => [...acc, v],
      [] as string[],
    )
    .option("--remote <name>", "Remote", "origin")
    .option("--no-cleanup", "Leave the checkouts where they are afterwards")
    .option("--no-approval", "Merge without waiting for an approval on the Review page")
    .option("--branch <branch>", "Land this approved branch rather than the one checked out, leaving the checkout alone. CI runs the tests: --check and --submodule don't apply")
    .option("--repo <name>", "With --branch: what the dev site calls this repository, when it isn't its own (e.g. @shop)")
    .option("--github-token-ref <ref>", "1Password reference (op://…) to the GitHub token to land with (default: github_token_ref in the saf-products.json above this repository; without one, your own git and gh)")
    .action(async (options: { githubTokenRef?: string; branch?: string; repo?: string; url?: string; submodule: string[]; check: string[]; remote: string; cleanup: boolean; approval: boolean }) => {
      const tokenRef = options.githubTokenRef ?? findGithubTokenRef(process.cwd());
      const signIn = () => {
        if (tokenRef) signInToGithub(tokenRef, (line) => console.log(line));
      };
      if (options.branch) {
        const site = reviewSite(siteUrl(options), options.repo, options.branch);
        // Asked to stop, it does where it waits, which is never once it's merging.
        const stop = new AbortController();
        process.on("SIGTERM", () => stop.abort(new Error("Cancelled. Nothing was merged, and the PR stays open for the next try.")));
        const sleep = (ms: number) => setTimeout(ms, undefined, { signal: stop.signal }).then(() => {}, () => stop.signal.throwIfAborted());
        await landBranch({ sleep, repo: process.cwd(), branch: options.branch, site, remote: options.remote, signIn, log: (line) => console.log(line) });
        return;
      }
      signIn();
      const submodules = submoduleSites(options.submodule, siteUrl(options));
      const scopes = [".", ...Object.keys(submodules)];
      const checks: LandCheck[] = options.check.map((c) => {
        const scope = scopes.find((p) => c.startsWith(`${p}: `));
        return scope ? { repo: scope, command: c.slice(scope.length + 2) } : { repo: null, command: c };
      });
      const result = await landReview({
        repo: process.cwd(),
        site: reviewSite(siteUrl(options)),
        submodules,
        checks,
        remote: options.remote,
        noCleanup: !options.cleanup,
        ...(options.approval ? { approval: { notify: notifyReviewer } } : {}),
        log: (line) => console.log(line),
        ...(process.stdin.isTTY ? { onCiFailure: askAboutCiFailure } : {}),
      });
      if (result.merged.length) {
        console.log("\nLanded:");
        for (const m of result.merged) console.log(`  ${m.repo} ${m.commit.slice(0, 8)} ${m.url}`);
      }
    });
};

/**
 * Gets the reviewer's attention: a terminal bell, and on macOS a
 * notification with a sound. Best effort; a missing tool is ignored.
 */
function notifyReviewer(message: string): void {
  process.stdout.write("\u0007");
  if (process.platform !== "darwin") return;
  const quoted = JSON.stringify(message);
  spawnSync("osascript", ["-e", `display notification ${quoted} with title "Land waiting for your review" sound name "Glass"`], { stdio: "ignore" });
}

/** Asks in the terminal what to do about a CI failure: [r]etry, [s]kip or [q]uit. */
async function askAboutCiFailure(failure: CiFailure): Promise<CiFailureChoice> {
  const retry = failure.failed.length ? "Re-run the failed jobs on GitHub, then [r]etry" : "[r]etry (keep waiting)";
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    for (;;) {
      const answer = (await rl.question(`\n${failure.message}\n${retry}, [s]kip CI and merge anyway, or [q]uit? `)).trim().toLowerCase();
      if (answer === "r" || answer === "retry") return "retry";
      if (answer === "s" || answer === "skip") return "skip";
      if (answer === "q" || answer === "quit" || answer === "") return "quit";
    }
  } finally {
    rl.close();
  }
}
