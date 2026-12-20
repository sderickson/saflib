import { describe, it, expect, vi } from "vitest";
import { stubGlobals } from "@saflib/vue/testing";
import { setupMockServer } from "@saflib/sdk/testing/mock";
import { http, HttpResponse } from "msw";
import BackupsAsync from "#pages/BackupsAsync.vue";
import { router } from "./test_router.ts";
import { mountTestApp } from "#test-app.ts";

const API = "http://api.localhost:3000";

describe("BackupsAsync", () => {
  stubGlobals();
  setupMockServer([
    http.get(`${API}/ops/backups`, () =>
      HttpResponse.json({
        configured: false,
        retention_days: null,
        databases: [],
        backups: [],
        external: {
          description: "Nightly dumps",
          error: null,
          backups: [
            { name: "2026-12-19.zip", created_at: "2026-12-19T04:01:00.000Z", size_bytes: 2048, url: "https://console.example/2026-12-19.zip" },
            { name: "2026-12-18.zip", created_at: "2026-12-18T04:01:00.000Z", size_bytes: null, url: null },
          ],
        },
      }),
    ),
  ]);

  it("lists backups kept elsewhere, linked, instead of saying there are none", async () => {
    await router.push("/ops/backups");
    const wrapper = mountTestApp(BackupsAsync, { attachTo: document.body });
    await vi.waitFor(() => expect(wrapper.findAll("[data-test=backups-external-row]")).toHaveLength(2));
    expect(wrapper.find("[data-test=backups-external]").text()).toContain("Nightly dumps");
    const [first, second] = wrapper.findAll("[data-test=backups-external-row]");
    expect(first!.find("a").attributes("href")).toBe("https://console.example/2026-12-19.zip");
    expect(second!.find("a").exists()).toBe(false);
    expect(wrapper.find("[data-test=backups-off]").exists()).toBe(false);
    expect(wrapper.find("[data-test=backups-calendar]").exists()).toBe(false);
    wrapper.unmount();
  });
});
