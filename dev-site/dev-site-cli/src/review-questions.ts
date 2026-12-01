/** A question as `GET /api/review/narrative` returns it. */
export interface QuestionReport {
  id: string;
  prompt: string;
  options: Array<{ id: string; label: string; current: boolean }>;
  current_text: string | null;
  answer: { choice: string | null; text: string | null; answered_at: string } | null;
  status: "unanswered" | "settled" | "waiting" | "changed";
}

/** What the author should do about each status, for the printout. */
const STATUS_LABELS: Record<QuestionReport["status"], string> = {
  waiting: "ANSWERED (act on it, then make it current)",
  changed: "CHANGED SINCE ANSWERED (reviewer to look again)",
  unanswered: "UNANSWERED",
  settled: "SETTLED",
};

const ORDER: QuestionReport["status"][] = ["waiting", "changed", "unanswered", "settled"];

/**
 * The narrative's questions as plain text for the author (an agent): the ones
 * the reviewer answered first, each with how it stands now and the answer.
 * `open` leaves out settled ones.
 */
export function formatQuestions(
  bundles: Array<{ slug: string; title: string; questions: QuestionReport[] }>,
  options: { open?: boolean } = {},
): string {
  const all = bundles.flatMap((b) => b.questions.map((q) => ({ bundle: b, q })));
  const shown = all
    .filter(({ q }) => !options.open || q.status !== "settled")
    .sort((x, y) => ORDER.indexOf(x.q.status) - ORDER.indexOf(y.q.status));
  if (!all.length) return "No questions in this narrative.\n";
  if (!shown.length) return `All ${all.length} questions are settled.\n`;
  const lines: string[] = [];
  for (const { bundle, q } of shown) {
    lines.push(`[${STATUS_LABELS[q.status]}] ${bundle.slug}/${q.id}: ${q.prompt}`);
    for (const o of q.options) {
      const marks = [o.current ? "current" : "", q.answer?.choice === o.id ? "reviewer's choice" : ""].filter(Boolean);
      lines.push(`  - [${o.current ? "x" : " "}] ${o.label} {#${o.id}}${marks.length ? `  <- ${marks.join(", ")}` : ""}`);
    }
    if (!q.options.length) lines.push(`  Current: ${q.current_text ?? "(not settled)"}`);
    if (q.answer?.text) lines.push(`  Reviewer: ${q.answer.text.replace(/\n/g, "\n            ")}`);
    lines.push("");
  }
  const counts = ORDER.map((s) => [s, all.filter(({ q }) => q.status === s).length] as const).filter(([, n]) => n);
  lines.push(counts.map(([s, n]) => `${n} ${s}`).join(", "));
  return lines.join("\n") + "\n";
}
