import { describe, expect, it } from "vitest";
import { formatQuestions, type QuestionReport } from "./review-questions.ts";

const q = (over: Partial<QuestionReport>): QuestionReport => ({
  id: "q",
  prompt: "Q?",
  options: [],
  current_text: null,
  answer: null,
  status: "unanswered",
  ...over,
});

describe("formatQuestions", () => {
  const bundles = [
    {
      slug: "audit",
      title: "Audit",
      questions: [
        q({ id: "done", prompt: "Settled?", status: "settled", options: [{ id: "a", label: "A", current: true }], answer: { choice: "a", text: null, answered_at: "" } }),
        q({
          id: "seal",
          prompt: "Mount the seal route?",
          status: "waiting",
          options: [
            { id: "always", label: "Always", current: true },
            { id: "configured", label: "When set up", current: false },
          ],
          answer: { choice: "configured", text: "Products opt in", answered_at: "" },
        }),
        q({ id: "rename", prompt: "Rename anything?" }),
      ],
    },
  ];

  it("lists answered questions first, marking the current option and the reviewer's choice", () => {
    expect(formatQuestions(bundles)).toBe(
      [
        "[ANSWERED (act on it, then make it current)] audit/seal: Mount the seal route?",
        "  - [x] Always {#always}  <- current",
        "  - [ ] When set up {#configured}  <- reviewer's choice",
        "  Reviewer: Products opt in",
        "",
        "[UNANSWERED] audit/rename: Rename anything?",
        "  Current: (not settled)",
        "",
        "[SETTLED] audit/done: Settled?",
        "  - [x] A {#a}  <- current, reviewer's choice",
        "",
        "1 waiting, 1 unanswered, 1 settled",
        "",
      ].join("\n"),
    );
  });

  it("leaves settled questions out with open", () => {
    expect(formatQuestions(bundles, { open: true })).not.toContain("audit/done");
    expect(formatQuestions([{ slug: "x", title: "X", questions: [bundles[0]!.questions[0]!] }], { open: true })).toBe(
      "All 1 questions are settled.\n",
    );
  });
});
