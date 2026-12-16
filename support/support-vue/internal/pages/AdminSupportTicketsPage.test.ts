import { describe, it, expect, vi } from "vitest";
import { stubGlobals } from "@saflib/vue/testing";
import { setupMockServer } from "@saflib/sdk/testing/mock";
import { http, HttpResponse } from "msw";
import { mountTestApp } from "#test-app.ts";
import AdminSupportTicketsAsync from "#pages/AdminSupportTicketsAsync.vue";
import { makeAdminTicket } from "#internal/test/fixtures.ts";
import { adminKratosHandlers } from "#internal/test/kratos-handlers.ts";

const requested: string[] = [];

describe("AdminSupportTicketsPage", () => {
  stubGlobals();
  setupMockServer([
    ...adminKratosHandlers,
    http.get("http://api.localhost:3000/admin/support/tickets", ({ request }) => {
      const url = new URL(request.url);
      requested.push(url.search);
      const status = url.searchParams.get("status");
      const tickets = status === "closed"
        ? [makeAdminTicket({ id: "t-closed", subject: "Old one", status: "closed", closed_by: "staff" })]
        : [makeAdminTicket({ id: "t1", pending_drafts: 2 })];
      return HttpResponse.json({ tickets });
    }),
  ]);

  it("shows open tickets first, then refetches when the status filter changes", async () => {
    const wrapper = mountTestApp(AdminSupportTicketsAsync, { props: { ticketLink: (id: string) => `/support/${id}` } });
    await vi.waitFor(() => expect(wrapper.find("[data-test=support-row-t1]").exists()).toBe(true));
    expect(wrapper.text()).toContain("2 to review");
    expect(wrapper.find("[data-test=support-row-id-t1]").text()).toBe("t1");
    expect(requested[0]).toContain("status=open");

    const closedButton = wrapper.findAll("[data-test=support-status-filter] button").find((b) => b.text() === "Closed")!;
    await closedButton.trigger("click");
    await vi.waitFor(() => expect(wrapper.find("[data-test=support-row-t-closed]").exists()).toBe(true));
  });
});
