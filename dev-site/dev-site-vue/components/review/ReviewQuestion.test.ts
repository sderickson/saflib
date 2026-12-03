import { describe, it, expect, vi } from "vitest";
import { stubGlobals } from "@saflib/vue/testing";
import { setupMockServer } from "@saflib/sdk/testing/mock";
import { http, HttpResponse } from "msw";
import ReviewQuestion from "./ReviewQuestion.vue";
import { mountTestApp } from "../../test-app.ts";
import type { ReviewQuestion as Question } from "../../review-format.ts";

const multipleChoice: Question = {
  id: "seal-mount",
  prompt: "Should the seal route always be mounted?",
  context: "It used to exist only when sealing was set up.",
  options: [
    { id: "always", label: "Always mount it", current: true },
    { id: "configured", label: "Only when set up", current: false },
  ],
  current_text: null,
  answer: null,
  status: "unanswered",
};

describe("ReviewQuestion", () => {
  stubGlobals();
  const sent: unknown[] = [];
  setupMockServer([
    http.put("http://test.localhost:3000/api/review/answers", async ({ request }) => {
      const body = (await request.json()) as Record<string, unknown>;
      sent.push(body);
      return HttpResponse.json({ question: { ...multipleChoice, answer: { choice: body.choice, text: body.text, answered_at: "2026-12-01T00:00:00.000Z" }, status: "waiting" } });
    }),
  ]);

  const mount = (question: Question) =>
    mountTestApp(ReviewQuestion, { props: { question, bundle: "audit", subdomain: "test", baseRef: "main", headRef: "HEAD" } });

  it("shows the prompt, context, options with the current one marked, and the status", () => {
    const wrapper = mount(multipleChoice);
    expect(wrapper.text()).toContain("Should the seal route always be mounted?");
    expect(wrapper.text()).toContain("It used to exist only when sealing was set up.");
    expect(wrapper.find('[data-option="always"]').text()).toContain("current");
    expect(wrapper.find('[data-option="configured"]').text()).not.toContain("current");
    expect(wrapper.find('[data-test="question-status"]').text()).toBe("Unanswered");
  });

  it("saves a choice with a note", async () => {
    sent.length = 0;
    const wrapper = mount(multipleChoice);
    await wrapper.find('[data-option="configured"] input').setValue(true);
    await wrapper.find('[data-test="question-text"] textarea').setValue("Products should opt in");
    await wrapper.find('[data-test="question-save"]').trigger("click");
    await vi.waitFor(() => expect(sent).toHaveLength(1));
    expect(sent[0]).toMatchObject({ bundle: "audit", question: "seal-mount", choice: "configured", text: "Products should opt in" });
  });

  it("keeps the current option in one click", async () => {
    sent.length = 0;
    const wrapper = mount(multipleChoice);
    await wrapper.find('[data-test="question-keep"]').trigger("click");
    await vi.waitFor(() => expect(sent).toHaveLength(1));
    expect(sent[0]).toMatchObject({ choice: "always", text: null });
  });

  it("answers a free-form question in text, showing how it's settled", async () => {
    sent.length = 0;
    const freeForm: Question = { ...multipleChoice, id: "rename", prompt: "Anything to rename?", context: "", options: [], current_text: "Nothing yet." };
    const wrapper = mount(freeForm);
    expect(wrapper.text()).toContain("Current: Nothing yet.");
    expect(wrapper.find('[data-test="question-keep"]').exists()).toBe(false);
    await wrapper.find('[data-test="question-text"] textarea').setValue("Call it seal-on-demand");
    await wrapper.find('[data-test="question-save"]').trigger("click");
    await vi.waitFor(() => expect(sent).toHaveLength(1));
    expect(sent[0]).toMatchObject({ question: "rename", choice: null, text: "Call it seal-on-demand" });
  });
});
