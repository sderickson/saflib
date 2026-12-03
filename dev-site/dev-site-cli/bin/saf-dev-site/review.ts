import { readFileSync, writeFileSync } from "node:fs";
import type { Command } from "commander";
import { formatQuestions, type QuestionReport } from "../../src/review-questions.ts";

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
      .option("--head <ref>", "Head ref (default: HEAD)");

  common(narrative.command("put <file>").description("Write the narrative from a markdown file. Prints commits no bundle claims."))
    .action(async (file: string, options: { url?: string; base?: string; head?: string }) => {
      const markdown = readFileSync(file, "utf8");
      const body = await call(`${siteUrl(options)}/api/review/narrative`, {
        method: "PUT",
        body: JSON.stringify({ markdown, base: options.base, head: options.head }),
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
  ).action(async (options: { url?: string; base?: string; head?: string }) => {
    const qs = new URLSearchParams();
    if (options.base) qs.set("base", options.base);
    if (options.head) qs.set("head", options.head);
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
    .action(async (file: string | undefined, options: { url?: string; base?: string; head?: string }) => {
      const qs = new URLSearchParams();
      if (options.base) qs.set("base", options.base);
      if (options.head) qs.set("head", options.head);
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
  ).action(async (options: { url?: string; base?: string; head?: string; open?: boolean }) => {
    const qs = new URLSearchParams();
    if (options.base) qs.set("base", options.base);
    if (options.head) qs.set("head", options.head);
    const body = await call(`${siteUrl(options)}/api/review/narrative?${qs}`);
    const n = body.narrative as { bundles: Array<{ slug: string; title: string; questions: QuestionReport[] }> } | null;
    if (!n) {
      console.log("No narrative for this branch yet.");
      return;
    }
    process.stdout.write(formatQuestions(n.bundles, { open: options.open }));
  });
};
