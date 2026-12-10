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
import { useSupportDialog } from "#composables/support-dialog.ts";

let posted: SupportRequestBody["createSupportTicket"] | null = null;
let uploaded: { url: string; names: string[] } | null = null;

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
          unread: false,
        },
        message: { id: "m1", ticket_id: "t1", author_kind: "user", body: posted.body, created_at: now, attachments: [] },
      },
      { status: 201 },
    );
  }),
  http.post("http://api.localhost:3000/support/tickets/:id/messages/:messageId/attachments", async ({ request }) => {
    // Raw multipart: request.formData() can't parse jsdom's File.
    const raw = await request.text();
    uploaded = { url: new URL(request.url).pathname, names: [...raw.matchAll(/name="files"; filename="([^"]+)"/g)].map((m) => m[1]!) };
    return HttpResponse.json({ attachments: [] }, { status: 201 });
  }),
];

describe("SupportDialog", () => {
  stubGlobals();
  setupMockServer(handlers);
  afterEach(() => {
    configureSupport({});
    posted = null;
    uploaded = null;
  });

  const mountDialog = async (
    props: Record<string, unknown> = { ticketLink: (id: string) => `/support/${id}` },
    slots: Record<string, string> = {},
  ) => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: "/records/:id", name: "record", component: { template: "<div />" } }],
    });
    await router.push("/records/abc");
    configureSupport({ appVersion: "9.9.9", collectContext: () => ({ record_id: "abc" }) });
    return mountWithPlugins(
      SupportDialog,
      { props: { modelValue: true, ...props }, slots, attachTo: document.body },
      { i18nMessages: support_vue_strings, router },
    );
  };

  it("sends the page's context with the ticket", async () => {
    const wrapper = await mountDialog();
    await vi.waitFor(() => expect(document.querySelector("[data-test=support-subject] input")).toBeTruthy());
    expect(document.querySelector("[data-test=support-context]")).toBeNull();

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

  it("uploads chosen files to the new ticket's first message", async () => {
    const wrapper = await mountDialog();
    await vi.waitFor(() => expect(document.querySelector("[data-test=support-files] input")).toBeTruthy());
    const subject = document.querySelector<HTMLInputElement>("[data-test=support-subject] input")!;
    subject.value = "Broken page";
    subject.dispatchEvent(new Event("input"));
    const body = document.querySelector<HTMLTextAreaElement>("[data-test=support-body] textarea")!;
    body.value = "Screenshot attached.";
    body.dispatchEvent(new Event("input"));
    const input = document.querySelector<HTMLInputElement>("[data-test=support-files] input")!;
    Object.defineProperty(input, "files", { value: [new File(["png"], "shot.png", { type: "image/png" })], configurable: true });
    input.dispatchEvent(new Event("change"));
    await nextTick();
    document.querySelector<HTMLElement>("[data-test=support-submit]")!.click();
    await vi.waitFor(() => expect(document.querySelector("[data-test=support-sent]")).toBeTruthy());
    // One file part (jsdom's File reaches Node's FormData as a Blob, so its name reads "blob" here).
    expect(uploaded?.url).toBe("/support/tickets/t1/messages/m1/attachments");
    expect(uploaded?.names).toHaveLength(1);
    expect(document.querySelector("[data-test=support-upload-failed]")).toBeNull();
    wrapper.unmount();
  });

  it("shows other ways to reach support from the help slot", async () => {
    const wrapper = await mountDialog(undefined, { help: "Call us at 555-0100" });
    await vi.waitFor(() => expect(document.querySelector("[data-test=support-help]")?.textContent).toContain("555-0100"));
    wrapper.unmount();
  });

  it("starts from a page's prefill", async () => {
    useSupportDialog().prefill.value = { subject: "Request a form", body: "Form I-130" };
    const wrapper = await mountDialog();
    await vi.waitFor(() => expect(document.querySelector<HTMLInputElement>("[data-test=support-subject] input")?.value).toBe("Request a form"));
    expect(document.querySelector<HTMLTextAreaElement>("[data-test=support-body] textarea")?.value).toBe("Form I-130");
    expect(useSupportDialog().prefill.value).toEqual({});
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
