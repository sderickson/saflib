import { describe, it, expect, vi } from "vitest";
import { defineComponent, h } from "vue";
import { stubGlobals, mountWithPlugins } from "@saflib/vue/testing";
import { setupMockServer } from "@saflib/sdk/testing/mock";
import { http, HttpResponse } from "msw";
import { support_vue_strings } from "../strings.ts";
import { makeTicket } from "#internal/test/fixtures.ts";
import { useUnreadSupportCount } from "./unread-support.ts";

describe("useUnreadSupportCount", () => {
  stubGlobals();
  setupMockServer([
    http.get("http://api.localhost:3000/support/tickets", () =>
      HttpResponse.json({ tickets: [makeTicket({ id: "a", unread: true }), makeTicket({ id: "b" }), makeTicket({ id: "c", unread: true })] }),
    ),
  ]);

  it("counts tickets with an unopened staff reply", async () => {
    const Probe = defineComponent({
      setup() {
        const count = useUnreadSupportCount();
        return () => h("span", { "data-test": "count" }, String(count.value));
      },
    });
    const wrapper = mountWithPlugins(Probe, {}, { i18nMessages: support_vue_strings });
    await vi.waitFor(() => expect(wrapper.find("[data-test=count]").text()).toBe("2"));
  });
});
