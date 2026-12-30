import { describe, expect, it } from "vitest";
import type { ReviewNarrative } from "@saflib/dev-site-spec";
import { fakeAgentJob } from "@saflib/dev-site-sdk/requests/agent-jobs/index.fakes";
import { jobOfReview, reviewLink, reviewMessage } from "./agent-jobs.ts";

type Bundle = ReviewNarrative["bundles"][number];
type Question = Bundle["questions"][number];

const question = (status: Question["status"], choice: string | null, text: string | null): Question => ({
  id: "q",
  prompt: "Mask it?",
  context: "",
  options: [
    { id: "yes", label: "Mask it", current: true },
    { id: "no", label: "Leave it", current: false },
  ],
  current_text: null,
  answer: { choice, text, answered_at: "2026-01-02T00:00:00.000Z" },
  status,
});
const narrative = (over: Partial<Bundle>) =>
  ({ bundles: [{ title: "Logs", comments: [], questions: [], ...over }] }) as unknown as ReviewNarrative;

describe("reviews of agents' branches", () => {
  it("links a job to its branch's review, and back", () => {
    const shop = fakeAgentJob();
    const saflib = fakeAgentJob({ id: "saflib-1", target: "saflib", branch: "agent/saflib-1" });
    expect(reviewLink(shop).query).toEqual({ repo: "@shop", head: "agent/shop-1" });
    expect(reviewLink(saflib).query).toEqual({ head: "agent/saflib-1" });
    expect(jobOfReview([saflib, shop], "@shop", shop.branch)).toBe(shop);
    expect(jobOfReview([saflib, shop], null, shop.branch)).toBeNull();
  });

  it("sends comments, and answers that ask for a change", () => {
    const message = reviewMessage(
      narrative({
        comments: [{ id: "c", body: "Test this.", created_at: "2026-01-02T00:00:00.000Z" }],
        questions: [question("waiting", "no", "For now"), question("settled", "yes", null)],
      }),
    );
    expect(message).toContain("## Logs\n\nComment: Test this.\n\nQuestion: Mask it?\nAnswer: Leave it. For now");
    expect(message).not.toContain("Answer: Mask it");
    expect(reviewMessage(narrative({}))).toBeNull();
  });
});
