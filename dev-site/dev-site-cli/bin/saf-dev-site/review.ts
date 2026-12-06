import { readFileSync, writeFileSync } from "node:fs";
import type { Command } from "commander";
import { formatQuestions, type QuestionReport } from "../../src/review-questions.ts";
import { publishReview, type PublishNarrative, type ReviewSite } from "../../src/review-publish.ts";
import { landReview, type LandCheck } from "../../src/review-land.ts";
import { rewriteNarrativeCommits, squashByBundles, type SquashBundle, type SubmoduleMap } from "../../src/review-squash.ts";

/** The dev site to talk to: `--url`, else `DEV_SITE_URL`, else the default local port. */
function siteUrl(options: { url?: string }): string {
  return (options.url ?? process.env.DEV_SITE_URL ?? "http://localhost:3099").replace(/\/+$/, "");
}

async function call(url: string, init?: RequestInit): Promise<Record<string, unknown>> {
  let res: Response;
  try {
    res = await fetch(url, { ...init, headers: { "content-type": "application/json", "x-requested-with": "XMLHttpRequest", ...init?.headers } });
  } catch {
    throw new Error(
      `Couldn't reach a dev site at ${new URL(url).origin}. Is it running? Point at another with --url (or DEV_SITE_URL), e.g. --url http://localhost:3199.`,
    );
  }
  const body = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    const reason = typeof body.message === "string" ? body.message : typeof body.error === "string" ? body.error : "";
    throw new Error(`${res.status} from ${url}${reason ? `: ${reason}` : ""}`);
  }
  return body;
}

/** A dev site as `review publish` uses it. */
function reviewSite(url: string, repo?: string): ReviewSite {
  const r: Record<string, string> = repo ? { repo } : {};
  return {
    getNarrative: async () => (await call(`${url}/api/review/narrative?${new URLSearchParams(r)}`)).narrative as PublishNarrative | null,
    putNarrative: async (markdown, head) => {
      await call(`${url}/api/review/narrative`, { method: "PUT", body: JSON.stringify({ markdown, head, ...r }) });
    },
    getExport: async (head) => (await call(`${url}/api/review/export?${new URLSearchParams({ head, ...r })}`)).markdown as string,
  };
}

export const addReviewCommand = (program: Command) => {
  const review = program.command("review").description("Work with the dev site's branch review.");
  const narrative = review
    .command("narrative")
    .description(
      "The branch's review narrative: a PR-style overview, then features, fixes and refactorings that claim commits (markdown; see the dev-site docs).",
    );

  const common = (cmd: Command) =>
    cmd
      .option("--url <url>", "Dev site URL (default $DEV_SITE_URL or http://localhost:3099)")
      .option("--base <ref>", "Base ref (default: the site's main ref)")
      .option("--head <ref>", "Head ref (default: HEAD)")
      .option("--repo <path>", "A submodule's path (e.g. saflib): its review, from this repository's dev site");

  common(narrative.command("put <file>").description("Write the narrative from a markdown file. Prints commits no bundle claims."))
    .action(async (file: string, options: { url?: string; base?: string; head?: string; repo?: string }) => {
      const markdown = readFileSync(file, "utf8");
      const body = await call(`${siteUrl(options)}/api/review/narrative`, {
        method: "PUT",
        body: JSON.stringify({ markdown, base: options.base, head: options.head, repo: options.repo }),
      });
      const n = body.narrative as { branch: string; bundles: unknown[] };
      const unassigned = body.unassigned as string[];
      console.log(`Saved the narrative for ${n.branch}: ${n.bundles.length} bundles.`);
      if (unassigned.length) console.log(`Commits in no bundle (${unassigned.length}):\n${unassigned.map((h) => `  ${h.slice(0, 8)}`).join("\n")}`);
    });

  common(
    review
      .command("export")
      .description(
        "Print the review as markdown for a PR comment: the overview, then each feature with its commits (pipe to pbcopy to copy it).",
      ),
  ).action(async (options: { url?: string; base?: string; head?: string; repo?: string }) => {
    const qs = new URLSearchParams();
    if (options.base) qs.set("base", options.base);
    if (options.head) qs.set("head", options.head);
    if (options.repo) qs.set("repo", options.repo);
    // The dev site renders it, so this matches the Review page's "Copy for PR".
    const res = await fetch(`${siteUrl(options)}/api/review/export?${qs}`);
    if (res.status === 404) {
      console.error("No narrative for this branch yet: write one and `saf-dev-site review narrative put <file>`.");
      process.exitCode = 1;
      return;
    }
    if (!res.ok) throw new Error(`The dev site said ${res.status}: ${await res.text()}`);
    process.stdout.write(((await res.json()) as { markdown: string }).markdown);
  });

  common(narrative.command("get [file]").description("Print the narrative's markdown, or write it to a file."))
    .action(async (file: string | undefined, options: { url?: string; base?: string; head?: string; repo?: string }) => {
      const qs = new URLSearchParams();
      if (options.base) qs.set("base", options.base);
      if (options.head) qs.set("head", options.head);
    if (options.repo) qs.set("repo", options.repo);
      const body = await call(`${siteUrl(options)}/api/review/narrative?${qs}`);
      const n = body.narrative as { markdown: string } | null;
      if (!n) {
        console.log("No narrative for this branch yet.");
        return;
      }
      if (file) writeFileSync(file, n.markdown);
      else process.stdout.write(n.markdown);
    });

  common(
    review
      .command("questions")
      .description(
        "Print the narrative's questions and the reviewer's answers, answered ones first. Act on each answered one, then make the chosen option current (or add a Current: line) and put the narrative again.",
      )
      .option("--open", "Leave out settled questions"),
  ).action(async (options: { url?: string; base?: string; head?: string; repo?: string; open?: boolean }) => {
    const qs = new URLSearchParams();
    if (options.base) qs.set("base", options.base);
    if (options.head) qs.set("head", options.head);
    if (options.repo) qs.set("repo", options.repo);
    const body = await call(`${siteUrl(options)}/api/review/narrative?${qs}`);
    const n = body.narrative as { bundles: Array<{ slug: string; title: string; questions: QuestionReport[] }> } | null;
    if (!n) {
      console.log("No narrative for this branch yet.");
      return;
    }
    process.stdout.write(formatQuestions(n.bundles, { open: options.open }));
  });

  common(
    review
      .command("comments")
      .description(
        "Print the reviewer's comments on the narrative's bundles, oldest first. Act on each, then delete it in the Review page (or with DELETE /api/review/comments/<id>) once it's handled.",
      ),
  ).action(async (options: { url?: string; base?: string; head?: string; repo?: string }) => {
    const qs = new URLSearchParams();
    if (options.base) qs.set("base", options.base);
    if (options.head) qs.set("head", options.head);
    if (options.repo) qs.set("repo", options.repo);
    const body = await call(`${siteUrl(options)}/api/review/narrative?${qs}`);
    const n = body.narrative as {
      bundles: Array<{ slug: string; title: string; comments: Array<{ id: string; body: string; created_at: string }> }>;
    } | null;
    if (!n) {
      console.log("No narrative for this branch yet.");
      return;
    }
    const withComments = n.bundles.filter((b) => b.comments.length);
    if (!withComments.length) console.log("No comments.");
    for (const b of withComments) {
      console.log(`## ${b.title} {#${b.slug}}\n`);
      for (const c of b.comments) console.log(`[${c.id} · ${c.created_at}]\n${c.body}\n`);
    }
  });

  common(
    review
      .command("squash")
      .description(
        "Rebuild the branch as one commit per narrative bundle, on a new branch (the branch itself is untouched). Bundles that can't be separated (each needs the other's changes, in either order) become one commit. The result's tree must equal the branch's. Squash a submodule first and pass its --write-map here with --submodule.",
      )
      .option("--branch <name>", "Branch to write (default <branch>-squashed)")
      .option("--narrative-out <file>", "Write the narrative with the squashed commits, to put for the new branch")
      .option("--write-map <file>", "Write the old-to-new commit map, for a superproject's --submodule")
      .option(
        "--submodule <path=map>",
        "Rewrite this submodule's pointers with the map its squash wrote (repeatable)",
        (v: string, acc: string[]) => [...acc, v],
        [] as string[],
      ),
  ).action(
    async (options: {
      url?: string;
      base?: string;
      head?: string; repo?: string;
      branch?: string;
      narrativeOut?: string;
      writeMap?: string;
      submodule: string[];
    }) => {
      const qs = new URLSearchParams();
      if (options.base) qs.set("base", options.base);
      if (options.head) qs.set("head", options.head);
    if (options.repo) qs.set("repo", options.repo);
      const body = await call(`${siteUrl(options)}/api/review/narrative?${qs}`);
      const n = body.narrative as { branch: string; base: string; markdown: string; bundles: SquashBundle[] } | null;
      if (!n) throw new Error("No narrative for this branch yet: write one and `saf-dev-site review narrative put <file>`.");
      const submodules: Record<string, SubmoduleMap> = {};
      for (const spec of options.submodule) {
        const [p, file] = spec.split("=");
        if (!p || !file) throw new Error(`--submodule takes <path>=<map file>, not ${spec}`);
        submodules[p] = (JSON.parse(readFileSync(file, "utf8")) as { submoduleMap: SubmoduleMap }).submoduleMap;
      }
      const result = squashByBundles({
        repo: process.cwd(),
        base: options.base ?? n.base,
        head: options.head ?? "HEAD",
        bundles: n.bundles,
        branch: options.branch ?? `${n.branch}-squashed`,
        submodules,
        log: (line) => console.log(line),
      });
      console.log(`\nWrote ${result.branch} (${result.tip.slice(0, 8)}): ${result.groups.filter((g) => g.commit).length} commits for ${n.bundles.length} bundles.`);
      for (const g of result.groups) {
        console.log(`  ${g.commit ? g.commit.slice(0, 8) : "(none)  "} ${g.slugs.join(" + ")} (${g.commits.length} commits)`);
        for (const why of g.mergedBecause) console.log(`           merged: ${why}`);
      }
      for (const note of result.notes) console.log(`  Note: ${note}`);
      if (options.writeMap) writeFileSync(options.writeMap, JSON.stringify(result, null, 2));
      if (options.narrativeOut) {
        writeFileSync(options.narrativeOut, rewriteNarrativeCommits(n.markdown, result.groups));
        console.log(`Narrative for ${result.branch}: ${options.narrativeOut} (narrative put it with --head ${result.branch})`);
      }
    },
  );

  review
    .command("publish")
    .description(
      "Squash the branch by bundle (as `review squash`), push <branch>-squashed, open its PR if there's none, and keep the review in one comment on it. Rerun after changing the branch or the narrative: an unchanged squash pushes nothing, a changed one force-pushes over this clone's last push (refused if someone else pushed). With --submodule, that repo goes first and the PR links its PR.",
    )
    .option("--url <url>", "This repo's dev site (default $DEV_SITE_URL or http://localhost:3099)")
    .option(
      "--submodule <path=url>",
      "Publish this submodule first (repeatable): its path, reviewed on this repository's dev site (saflib), or path=url for its own dev site",
      (v: string, acc: string[]) => [...acc, v],
      [] as string[],
    )
    .option("--remote <name>", "Remote to push to", "origin")
    .option("--dry-run", "Squash and say what would be pushed, opened and commented; change nothing remote")
    .action(async (options: { url?: string; submodule: string[]; remote: string; dryRun?: boolean }) => {
      const submodules: Record<string, ReviewSite> = {};
      for (const spec of options.submodule) {
        const at = spec.indexOf("=");
        if (at < 0) submodules[spec] = reviewSite(siteUrl(options), spec);
        else submodules[spec.slice(0, at)] = reviewSite(spec.slice(at + 1).replace(/\/+$/, ""));
      }
      const results = await publishReview({
        repo: process.cwd(),
        site: reviewSite(siteUrl(options)),
        submodules,
        remote: options.remote,
        dryRun: options.dryRun,
        log: (line) => console.log(line),
      });
      console.log("");
      for (const r of results) {
        console.log(`${r.branch} ${r.tip.slice(0, 8)}: push ${r.pushed}, review comment ${r.comment}${r.pr ? `, ${r.pr.url}` : ""}`);
      }
    });

  review
    .command("land")
    .description(
      "Merge the branch's PRs, on this machine with your git and gh: publish (so each PR is the current squash), run the local checks for the repos with changes, wait for CI on every PR, then merge with merge commits, submodules first, repointing this repository at each submodule's merge and waiting for its CI again. Nothing merges unless every check passed; each merge is pinned to the commit checked. Then both checkouts go back to the base branch.",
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
    .action(async (options: { url?: string; submodule: string[]; check: string[]; remote: string; cleanup: boolean }) => {
      const submodules: Record<string, ReviewSite> = {};
      for (const spec of options.submodule) {
        const at = spec.indexOf("=");
        if (at < 0) submodules[spec] = reviewSite(siteUrl(options), spec);
        else submodules[spec.slice(0, at)] = reviewSite(spec.slice(at + 1).replace(/\/+$/, ""));
      }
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
        log: (line) => console.log(line),
      });
      if (result.merged.length) {
        console.log("\nLanded:");
        for (const m of result.merged) console.log(`  ${m.repo} ${m.commit.slice(0, 8)} ${m.url}`);
      }
    });
};
