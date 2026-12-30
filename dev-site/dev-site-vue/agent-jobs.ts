import type { AgentJob, ReviewNarrative } from "@saflib/dev-site-spec";

/** What a review request calls the repository a job works on (null: the dev site's own, which is saflib). */
const jobRepo = (job: Pick<AgentJob, "target">) => (job.target === "saflib" ? null : `@${job.target}`);

/** The Review page for a job's branch. */
export const reviewLink = (job: Pick<AgentJob, "target" | "branch">) => {
  const repo = jobRepo(job);
  return { path: "/review", query: { ...(repo ? { repo } : {}), head: job.branch } };
};

/** The job whose branch a review is about, if there is one. */
export const jobOfReview = (jobs: AgentJob[], repo: string | null, head: string) =>
  jobs.find((job) => job.branch === head && jobRepo(job) === repo) ?? null;

/**
 * The reviewer's comments and the answers still to act on, as a message to
 * the agent; null when there are none. All of them each time, so none is
 * missed: the agent knows what it has done.
 */
export function reviewMessage(narrative: ReviewNarrative): string | null {
  const sections = narrative.bundles.flatMap((bundle) => {
    const comments = bundle.comments.map((comment) => `Comment: ${comment.body}`);
    const answers = bundle.questions
      .filter((question) => question.answer && question.status === "waiting")
      .map((question) => {
        const choice = question.options.find((option) => option.id === question.answer!.choice)?.label;
        return `Question: ${question.prompt}\nAnswer: ${[choice, question.answer!.text].filter(Boolean).join(". ")}`;
      });
    const items = [...comments, ...answers];
    return items.length ? [`## ${bundle.title}\n\n${items.join("\n\n")}`] : [];
  });
  if (!sections.length) return null;
  return `My review of your branch. Act on whatever you haven't yet, commit, and bring your review notes up to date.\n\n${sections.join("\n\n")}`;
}
