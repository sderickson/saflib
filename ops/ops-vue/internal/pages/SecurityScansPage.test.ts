import { describe, it, expect, vi } from "vitest";
import { stubGlobals } from "@saflib/vue/testing";
import { setupMockServer } from "@saflib/sdk/testing/mock";
import { http, HttpResponse } from "msw";
import SecurityScansAsync from "#pages/SecurityScansAsync.vue";
import { router } from "./test_router.ts";
import { mountTestApp } from "#test-app.ts";

const API = "http://api.localhost:3000";

const scan = (o: Record<string, unknown>) => ({
  id: "s1",
  kind: "trivy",
  target: "app",
  status: "pass",
  summary: { critical: 0, high: 0, medium: 0, low: 0, info: 0 },
  ran_at: "2026-11-28T03:00:00.000Z",
  received_at: "2026-11-28T03:01:00.000Z",
  reported_by: "tok",
  commit: null,
  image_digest: null,
  report_url: null,
  stale: false,
  untrusted: { findings: [] },
  ...o,
});

describe("SecurityScansAsync", () => {
  stubGlobals();
  setupMockServer([
    http.get(`${API}/ops/security-scans`, () =>
      HttpResponse.json({
        scans: [
          scan({ id: "a", kind: "canary", target: "prod", stale: true }),
          scan({
            id: "b",
            status: "fail",
            summary: { critical: 0, high: 2, medium: 0, low: 3, info: 0 },
            report_url: "javascript:alert(1)",
            untrusted: {
              findings: [{ severity: "high", title: "openssl <img src=x> overread", rule: "CVE-2026-1", location: "libssl3", fixable: true }],
            },
          }),
          scan({ id: "c", kind: "nmap", target: "vm-1" }),
        ],
      }),
    ),
    http.get(`${API}/ops/security-scans/history`, () =>
      HttpResponse.json({ scans: [scan({ id: "b", status: "fail" }), scan({ id: "old", ran_at: "2026-11-21T03:00:00.000Z" })] }),
    ),
  ]);

  it("lists failed and stale scans first, and opens one's findings (as plain text) and history", async () => {
    await router.push("/ops/security");
    const wrapper = mountTestApp(SecurityScansAsync, { attachTo: document.body });
    await vi.waitFor(() => expect(wrapper.findAll("[data-test=scan-row]")).toHaveLength(3));
    const rows = wrapper.findAll("[data-test=scan-row]");
    expect(rows.map((r) => r.attributes("data-status"))).toEqual(["pass", "fail", "pass"]);
    expect(rows[0]!.text()).toContain("canary");
    expect(rows[2]!.text()).toContain("nmap");
    expect(rows[0]!.find("[data-test=scan-stale]").exists()).toBe(true);
    expect(rows[1]!.find("[data-test=scan-counts]").text()).toBe("2 high · 3 low");

    await rows[1]!.trigger("click");
    await vi.waitFor(() => expect(wrapper.findAll("[data-test=scan-history]")).toHaveLength(2));
    const finding = wrapper.find("[data-test=scan-finding]");
    expect(finding.text()).toContain("openssl <img src=x> overread");
    expect(finding.text()).toContain("CVE-2026-1 · libssl3");
    expect(finding.find("img").exists()).toBe(false);
    // A report URL that isn't http(s) isn't linked.
    expect(wrapper.find("[data-test=scan-detail] a").exists()).toBe(false);
    wrapper.unmount();
  });
});

describe("SecurityScansAsync with no reports", () => {
  stubGlobals();
  setupMockServer([http.get(`${API}/ops/security-scans`, () => HttpResponse.json({ scans: [] }))]);

  it("says how scans report", async () => {
    const wrapper = mountTestApp(SecurityScansAsync);
    await vi.waitFor(() => expect(wrapper.find("[data-test=scans-empty]").text()).toContain("saf-ops report-scan"));
    wrapper.unmount();
  });
});
