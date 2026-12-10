import { describe, it, expect, vi } from "vitest";
import { stubGlobals } from "@saflib/vue/testing";
import { setupMockServer } from "@saflib/sdk/testing/mock";
import { http, HttpResponse } from "msw";
import { mountTestApp } from "#test-app.ts";
import SupportTicketsAsync from "#pages/SupportTicketsAsync.vue";
import { makeTicket } from "#internal/test/fixtures.ts";

let tickets = [makeTicket({ status: "waiting_on_user", unread: true }), makeTicket({ id: "t2", subject: "Closed one", status: "closed", closed_by: "user" })];

describe("SupportTicketsPage", () => {
  stubGlobals();
  setupMockServer([http.get("http://api.localhost:3000/support/tickets", () => HttpResponse.json({ tickets }))]);

  it("lists the user's tickets with their status, linking to each", async () => {
    const wrapper = mountTestApp(SupportTicketsAsync, { props: { ticketLink: (id: string) => `/support/${id}` } });
    await vi.waitFor(() => expect(wrapper.find("[data-test=support-ticket-t1]").exists()).toBe(true));
    expect(wrapper.text()).toContain("Can't download my form");
    expect(wrapper.find("[data-test=support-ticket-t1]").text()).toContain("We replied");
    expect(wrapper.find("[data-test=support-ticket-t1] [data-test=support-unread]").text()).toBe("New reply");
    expect(wrapper.find("[data-test=support-ticket-t2] [data-test=support-unread]").exists()).toBe(false);
    expect(wrapper.find("[data-test=support-ticket-t2]").text()).toContain("Closed");
    expect(wrapper.find("[data-test=support-ticket-t1]").attributes("href")).toBe("/support/t1");
    expect(wrapper.find("[data-test=support-new]").exists()).toBe(true);
  });

  it("says so when there are none", async () => {
    tickets = [];
    const wrapper = mountTestApp(SupportTicketsAsync);
    await vi.waitFor(() => expect(wrapper.find("[data-test=support-empty]").exists()).toBe(true));
  });
});
