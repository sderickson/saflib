import { afterEach, describe, expect, it, vi } from "vitest";
import { stubGlobals } from "@saflib/vue/testing";
import { setupMockServer } from "@saflib/sdk/testing/mock";
import { http, HttpResponse } from "msw";
import { nextTick } from "vue";
import { createMemoryHistory, createRouter } from "vue-router";
import type { SupportRequestBody } from "@saflib/support-spec";
import { mountWithPlugins } from "@saflib/vue/testing";
import { support_vue_strings } from "../strings.ts";
import { configureSupport } from "#composables/support-context.ts";
import SupportDialog from "./SupportDialog.vue";

let posted: SupportRequestBody["createSupportTicket"] | null = null;

const handlers = [
  http.post("http://api.localhost:3000/support/tickets", async ({ request }) => {
    posted = (await request.json()) as SupportRequestBody["createSupportTicket"];
    const now = new Date().toISOString();
    return HttpResponse.json(
      {
        ticket: {
          id: "t1",
          subject: posted.subject,
          status: "open",
          closed_by: null,
          email_updates: posted.email_updates,
          created_at: now,
          updated_at: now,
          last_user_message_at: now,
          last_staff_message_at: null,
        },
        message: { id: "m1", ticket_id: "t1", author_kind: "user", body: posted.body, created_at: now },
      },
      { status: 201 },
    );
  }),
];

describe("SupportDialog", () => {
  stubGlobals();
  setupMockServer(handlers);
  afterEach(() => {
    configureSupport({});
    posted = null;
  });

  const mountDialog = async (props: Record<string, unknown> = { ticketLink: (id: string) => `/support/${id}` }) => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: "/records/:id", name: "record", component: { template: "<div />" } }],
    });
    await router.push("/records/abc");
    configureSupport({ appVersion: "9.9.9", collectContext: () => ({ record_id: "abc" }) });
    return mountWithPlugins(
      SupportDialog,
      { props: { modelValue: true, ...props }, attachTo: document.body },
      { i18nMessages: support_vue_strings, router },
    );
  };

  it("shows the context it will send, then sends exactly that", async () => {
    const wrapper = await mountDialog();
    await vi.waitFor(() => expect(document.querySelector("[data-test=support-subject] input")).toBeTruthy());
    document.querySelector<HTMLElement>("[data-test=support-context] button")!.click();
    await vi.waitFor(() => expect(document.body.textContent).toContain("9.9.9"));
    expect(document.querySelector("[data-test=context-product-record_id]")?.textContent).toContain("abc");

    const subject = document.querySelector<HTMLInputElement>("[data-test=support-subject] input")!;
    subject.value = "Can't download";
    subject.dispatchEvent(new Event("input"));
    const body = document.querySelector<HTMLTextAreaElement>("[data-test=support-body] textarea")!;
    body.value = "Nothing happens.";
    body.dispatchEvent(new Event("input"));
    await nextTick();
    document.querySelector<HTMLElement>("[data-test=support-submit]")!.click();

    await vi.waitFor(() => expect(document.querySelector("[data-test=support-sent]")).toBeTruthy());
    expect(posted).toMatchObject({
      subject: "Can't download",
      body: "Nothing happens.",
      email_updates: true,
      context: { defaults: { app_version: "9.9.9", route: { fullPath: "/records/abc" } }, product: { record_id: "abc" } },
    });
    expect(wrapper.emitted("created")).toEqual([["t1"]]);
    wrapper.unmount();
  });

  it("links to the ticket in another app with ticketHref", async () => {
    const wrapper = await mountDialog({ ticketHref: (id: string) => `https://account.example.com/support/${id}` });
    await vi.waitFor(() => expect(document.querySelector("[data-test=support-subject] input")).toBeTruthy());
    const subject = document.querySelector<HTMLInputElement>("[data-test=support-subject] input")!;
    subject.value = "Help";
    subject.dispatchEvent(new Event("input"));
    const body = document.querySelector<HTMLTextAreaElement>("[data-test=support-body] textarea")!;
    body.value = "Please.";
    body.dispatchEvent(new Event("input"));
    await nextTick();
    document.querySelector<HTMLElement>("[data-test=support-submit]")!.click();
    await vi.waitFor(() => expect(document.querySelector("[data-test=support-view]")).toBeTruthy());
    expect(document.querySelector("[data-test=support-view]")?.getAttribute("href")).toBe("https://account.example.com/support/t1");
    wrapper.unmount();
  });

  it("doesn't send without a subject and message", async () => {
    const wrapper = await mountDialog();
    await vi.waitFor(() => expect(document.querySelector("[data-test=support-submit]")).toBeTruthy());
    document.querySelector<HTMLElement>("[data-test=support-submit]")!.click();
    await new Promise((r) => setTimeout(r, 50));
    expect(posted).toBeNull();
    wrapper.unmount();
  });
});
