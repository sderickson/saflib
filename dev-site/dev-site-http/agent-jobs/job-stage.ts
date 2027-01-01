import type { AgentJob, AgentJobStage } from "@saflib/dev-site-spec";

/** What's known about a job's branch, outside of the job itself. */
export interface BranchFacts {
  /** The branch's commit in the checkout; null when there's nothing on it yet. */
  head: string | null;
  /** The commit the reviewer approved, if any. */
  approved: string | null;
  /** The latest try at landing it, since the runner started. */
  landing: { status: "running" | "landed" | "failed" | "cancelled"; log: string } | null;
  /** Whether the main branch has it. */
  landed: boolean;
  /** The latest deploy of it, on its own or with the main branch. */
  deployment: { status: string; log: string } | null;
  /** Which of the repository's products run it, by name, and which don't. */
  products: { running: string[]; others: string[] };
}

const MAX_DETAIL = 160;

/** Where a job's branch is, and so what's next. See the spec's `agent-job-stage`. */
export function jobStage(job: Pick<AgentJob, "status"> & { turn_failed: boolean }, facts: BranchFacts): AgentJobStage {
  const stage = (name: AgentJobStage["name"], detail: string | null = null): AgentJobStage => ({ name, detail });
  if (job.status === "failed") return stage("failed");
  if (job.status === "preparing") return stage("setting-up");
  if (job.status === "working") return stage("working");
  if (facts.deployment?.status === "deploying") return stage("deploying", lastLine(facts.deployment.log));
  if (facts.landed) {
    const { running, others } = facts.products;
    if (others.length && facts.deployment?.status === "failed") return stage("deploy", `The last deploy didn't finish.${running.length ? ` Running in ${list(running)}, not in ${list(others)}.` : ""}`);
    if (!running.length) return others.length ? stage("deploy") : stage("done", "Landed.");
    return stage("done", `Running in ${list(running)}${others.length ? `, not in ${list(others)}` : ""}.`);
  }
  if (facts.landing?.status === "running") return stage("landing", lastLine(facts.landing.log));
  if (job.turn_failed) return stage("reply", "Its last turn didn't finish.");
  if (!facts.head) return stage("reply");
  if (facts.approved !== facts.head) return stage("review");
  if (facts.landing?.status === "failed") return stage("land-failed", lastLine(facts.landing.log));
  return stage("land", facts.products.running.length ? `Running in ${list(facts.products.running)}, without having landed.` : null);
}

const list = (names: string[]) => new Intl.ListFormat("en").format(names);

function lastLine(log: string): string | null {
  const line = log.split("\n").map((text) => text.trim()).filter(Boolean).at(-1);
  return line ? `${line[0]!.toUpperCase()}${line.slice(1, MAX_DETAIL)}` : null;
}
