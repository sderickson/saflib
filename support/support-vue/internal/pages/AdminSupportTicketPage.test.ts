import { describe, it, expect, vi, beforeEach } from "vitest";
import { stubGlobals } from "@saflib/vue/testing";
import { setupMockServer } from "@saflib/sdk/testing/mock";
import { http, HttpResponse } from "msw";
import { createMemoryHistory, createRouter } from "vue-router";
import { mountWithPlugins } from "@saflib/vue/testing";
import { support_vue_strings } from "../../strings.ts";
import AdminSupportTicketAsync from "#pages/AdminSupportTicketAsync.vue";
import { makeAdminTicket, makeMessage } from "#internal/test/fixtures.ts";
import { adminKratosHandlers } from "#internal/test/kratos-handlers.ts";

const api = "http://api.localhost:3000";
const agent = { kind: "agent" as const, user_id: null, token_id: "tok1", label: "maintenance agent" };
const posted: { url: string; body: unknown }[] = [];
let drafts: unknown[] = [];

const detail = () => ({
  ticket: makeAdminTicket({ pending_drafts: drafts.length }),
  messages: [
    makeMessage({
      attachments: [{ id: "a1", message_id: "m1", filename: "shot.png", content_type: "image/png", size: 2048, created_at: "2026-12-08T17:00:00.000Z" }],
    }),
  ].map((m) => ({ ...m, author_user_id: "user-1" })),
  notes: [{ id: "n1", ticket_id: "t1", body: "Saw a 500 in the logs.", author: agent, created_at: "2026-12-08T17:01:00.000Z" }],
  drafts,
  context: { defaults: { locale: "en-US" }, product: { record_id: "abc" } },
});

describe("AdminSupportTicketPage", () => {
  stubGlobals();
  setupMockServer([
    ...adminKratosHandlers,
    http.get(`${api}/admin/support/tickets/t1`, () => HttpResponse.json(detail())),
    http.post(`${api}/admin/support/tickets/t1/messages`, async ({ request }) => {
      posted.push({ url: "reply", body: await request.json() });
      drafts = [];
      const d = detail();
      return HttpResponse.json({ ticket: d.ticket, message: { ...d.messages[0], id: "m2" } }, { status: 201 });
    }),
    http.post(`${api}/admin/support/tickets/t1/notes`, async ({ request }) => {
      posted.push({ url: "note", body: await request.json() });
      return HttpResponse.json({ note: { ...detail().notes[0], id: "n2" } }, { status: 201 });
    }),
    http.patch(`${api}/admin/support/tickets/t1`, async ({ request }) => {
      posted.push({ url: "update", body: await request.json() });
      return HttpResponse.json({ ticket: detail().ticket });
    }),
  ]);

  beforeEach(() => {
    posted.length = 0;
    drafts = [
      {
        id: "d1", ticket_id: "t1", body: "It should work now.", notes: "Fixed by the 17:30 deploy.", author: agent,
        status: "pending", sent_message_id: null, created_at: "2026-12-08T17:02:00.000Z", updated_at: "2026-12-08T17:02:00.000Z",
      },
    ];
  });

  const mountPage = async () => {
    const router = createRouter({ history: createMemoryHistory(), routes: [{ path: "/support/:id", component: AdminSupportTicketAsync }] });
    await router.push("/support/t1");
    const wrapper = mountWithPlugins(AdminSupportTicketAsync, {}, { i18nMessages: support_vue_strings, router });
    await vi.waitFor(() => expect(wrapper.find("[data-test=support-status]").exists()).toBe(true));
    return wrapper;
  };

  it("shows the ticket's id in its details", async () => {
    const wrapper = await mountPage();
    expect(wrapper.find("[data-test=support-ticket-id]").text()).toBe("t1");
  });

  it("shows agent notes under the token's name and drafts with their notes", async () => {
    const wrapper = await mountPage();
    expect(wrapper.find("[data-test=support-note-n1]").text()).toContain("maintenance agent");
    expect(wrapper.find("[data-test=support-note-n1]").text()).toContain("Saw a 500 in the logs.");
    expect(wrapper.find("[data-test=support-draft-d1]").text()).toContain("Fixed by the 17:30 deploy.");
    expect(wrapper.text()).toContain("record_id");
  });

  it("shows the user's screenshot from the admin route", async () => {
    const wrapper = await mountPage();
    expect(wrapper.find("[data-test=support-attachment-a1]").attributes("href")).toBe(`${api}/admin/support/tickets/t1/attachments/a1`);
  });

  it("edits and sends a draft", async () => {
    const wrapper = await mountPage();
    await wrapper.find("[data-test=support-use-draft]").trigger("click");
    const textarea = wrapper.find("[data-test=support-reply] textarea");
    expect((textarea.element as HTMLTextAreaElement).value).toBe("It should work now.");
    await textarea.setValue("It should work now. Sorry!");
    await wrapper.find("[data-test=support-send]").trigger("click");
    await vi.waitFor(() =>
      expect(posted).toContainEqual({ url: "reply", body: { body: "It should work now. Sorry!", status: "waiting_on_user", draft_id: "d1" } }),
    );
  });

  it("adds a staff note and closes the ticket", async () => {
    const wrapper = await mountPage();
    await wrapper.find("[data-test=support-mode-note]").trigger("click");
    await vi.waitFor(() => expect(wrapper.find("[data-test=support-note-input]").exists()).toBe(true));
    await wrapper.find("[data-test=support-note-input] textarea").setValue("Asked eng.");
    await wrapper.find("[data-test=support-add-note]").trigger("click");
    await wrapper.find("[data-test=support-close]").trigger("click");
    await vi.waitFor(() => expect(posted).toContainEqual({ url: "note", body: { body: "Asked eng." } }));
    await vi.waitFor(() => expect(posted).toContainEqual({ url: "update", body: { status: "closed" } }));
  });
});
