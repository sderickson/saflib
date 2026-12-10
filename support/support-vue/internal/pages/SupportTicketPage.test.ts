import { describe, it, expect, vi, beforeEach } from "vitest";
import { stubGlobals } from "@saflib/vue/testing";
import { setupMockServer } from "@saflib/sdk/testing/mock";
import { http, HttpResponse } from "msw";
import { createMemoryHistory, createRouter } from "vue-router";
import { mountWithPlugins } from "@saflib/vue/testing";
import { support_vue_strings } from "../../strings.ts";
import SupportTicketAsync from "#pages/SupportTicketAsync.vue";
import { makeMessage, makeTicket } from "#internal/test/fixtures.ts";

const api = "http://api.localhost:3000";
let ticket = makeTicket();
let messages = [makeMessage()];
const sent: unknown[] = [];

describe("SupportTicketPage", () => {
  stubGlobals();
  setupMockServer([
    http.get(`${api}/support/tickets/t1`, () =>
      HttpResponse.json({ ticket, messages, context: { defaults: { locale: "en-US" }, product: { record_id: "abc" } } }),
    ),
    http.post(`${api}/support/tickets/t1/messages`, async ({ request }) => {
      const body = (await request.json()) as { body: string };
      sent.push(body);
      const message = makeMessage({ id: "m2", body: body.body });
      messages = [...messages, message];
      ticket = { ...ticket, status: "open", closed_by: null };
      return HttpResponse.json({ ticket, message }, { status: 201 });
    }),
    http.patch(`${api}/support/tickets/t1`, async ({ request }) => {
      const body = (await request.json()) as { status?: "open" | "closed" };
      sent.push(body);
      if (body.status) ticket = { ...ticket, status: body.status, closed_by: body.status === "closed" ? "user" : null };
      return HttpResponse.json({ ticket });
    }),
  ]);

  beforeEach(() => {
    ticket = makeTicket({ status: "waiting_on_user" });
    messages = [makeMessage(), makeMessage({ id: "m-staff", author_kind: "staff", body: "Try again now?" })];
    sent.length = 0;
  });

  const mountPage = async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: "/support/:id", component: SupportTicketAsync }],
    });
    await router.push("/support/t1");
    const wrapper = mountWithPlugins(SupportTicketAsync, {}, { i18nMessages: support_vue_strings, router });
    await vi.waitFor(() => expect(wrapper.find("[data-test=support-status]").exists()).toBe(true));
    return wrapper;
  };

  it("shows the thread, labelling support's replies", async () => {
    const wrapper = await mountPage();
    expect(wrapper.find("[data-test=support-message-m-staff]").text()).toContain("Support");
    expect(wrapper.find("[data-test=support-message-m-staff]").text()).toContain("Try again now?");
    expect(wrapper.find("[data-test=support-status]").text()).toBe("We replied");
  });

  it("shows a screenshot as a thumbnail and a PDF as a download", async () => {
    messages = [
      makeMessage({
        attachments: [
          { id: "a-img", message_id: "m1", filename: "shot.png", content_type: "image/png", size: 2048, created_at: ticket.created_at },
          { id: "a-pdf", message_id: "m1", filename: "notice.pdf", content_type: "application/pdf", size: 3 * 1024 * 1024, created_at: ticket.created_at },
        ],
      }),
    ];
    const wrapper = await mountPage();
    expect(wrapper.find("[data-test=support-attachment-a-img]").attributes("href")).toBe(`${api}/support/tickets/t1/attachments/a-img`);
    expect(wrapper.find("[data-test=support-attachment-a-pdf]").text()).toContain("notice.pdf · 3.0 MB");
  });

  it("sends a reply", async () => {
    const wrapper = await mountPage();
    await wrapper.find("[data-test=support-reply] textarea").setValue("Still broken.");
    await wrapper.find("[data-test=support-send]").trigger("click");
    await vi.waitFor(() => expect(sent).toEqual([{ body: "Still broken." }]));
    await vi.waitFor(() => expect(wrapper.find("[data-test=support-status]").text()).toBe("Waiting on us"));
  });

  it("closes the request", async () => {
    const wrapper = await mountPage();
    await wrapper.find("[data-test=support-settings]").trigger("click");
    await vi.waitFor(() => expect(document.querySelector("[data-test=support-close]")).toBeTruthy());
    document.querySelector<HTMLElement>("[data-test=support-close]")!.click();
    await vi.waitFor(() => expect(sent).toEqual([{ status: "closed" }]));
    await vi.waitFor(() => expect(document.querySelector("[data-test=support-reopen]")).toBeTruthy());
  });
});
