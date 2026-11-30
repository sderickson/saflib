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
  image: null,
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
        acks: [],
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
  setupMockServer([http.get(`${API}/ops/security-scans`, () => HttpResponse.json({ scans: [], acks: [] }))]);

  it("says how scans report", async () => {
    const wrapper = mountTestApp(SecurityScansAsync);
    await vi.waitFor(() => expect(wrapper.find("[data-test=scans-empty]").text()).toContain("saf-ops report-scan"));
    wrapper.unmount();
  });
});

describe("SecurityScansAsync acknowledging findings", () => {
  stubGlobals();
  let posted: Record<string, unknown> | undefined;
  let removed: string | undefined;
  const findings = [
    { severity: "critical", title: "grpc", rule: "CVE-1", fixable: true, effect: "fail" },
    { severity: "high", title: "docker", rule: "CVE-2", effect: "warn" },
    { severity: "medium", title: "minor", rule: "CVE-3" },
  ];
  setupMockServer([
    http.get(`${API}/ops/security-scans`, () =>
      HttpResponse.json({
        scans: [scan({ id: "p", target: "prom", status: "fail", effective_status: "warn", untrusted: { findings } })],
        acks: [
          {
            id: "ack1",
            kind: "trivy",
            target: "prom",
            rule: "CVE-1",
            note: "Not exposed",
            until: "2027-03-01T00:00:00.000Z",
            acked_at: "2026-11-30T00:00:00.000Z",
            acked_by: "ops_token:t",
          },
        ],
      }),
    ),
    http.get(`${API}/ops/security-scans/history`, () => HttpResponse.json({ scans: [] })),
    http.post(`${API}/ops/security-scans/acks`, async ({ request }) => {
      posted = (await request.json()) as Record<string, unknown>;
      return HttpResponse.json({ acks: [] });
    }),
    http.delete(`${API}/ops/security-scans/acks/:id`, ({ params }) => {
      removed = String(params.id);
      return HttpResponse.json({
        ack: { id: removed, kind: "trivy", target: "prom", rule: "CVE-1", note: "n", until: "2027-03-01T00:00:00.000Z", acked_at: "2026-11-30T00:00:00.000Z", acked_by: "user:1" },
      });
    }),
  ]);

  it("shows the effective status, acknowledges what counts with a note and date, and withdraws", async () => {
    await router.push("/ops/security");
    const wrapper = mountTestApp(SecurityScansAsync, { attachTo: document.body });
    await vi.waitFor(() => expect(wrapper.find("[data-test=scan-row]").exists()).toBe(true));
    const row = wrapper.find("[data-test=scan-row]");
    expect(row.attributes("data-status")).toBe("warn");
    expect(row.find("[data-test=scan-acknowledged]").text()).toBe("1 acknowledged");

    await row.trigger("click");
    await vi.waitFor(() => expect(wrapper.find("[data-test=scan-ack-bar]").exists()).toBe(true));
    // Only the unacknowledged finding that counts can be picked.
    expect(wrapper.findAll("[data-test=scan-finding-select]")).toHaveLength(1);
    expect(wrapper.find("[data-test=scan-finding-acked]").text()).toContain("by an ops token: Not exposed");
    const button = wrapper.find("[data-test=scan-ack]");
    expect(button.attributes("disabled")).toBeDefined();

    await wrapper.find("[data-test=scan-select-all]").trigger("click");
    await wrapper.find("[data-test=scan-ack-note] input").setValue("Docker client code, unused");
    await vi.waitFor(() => expect(wrapper.find("[data-test=scan-ack]").attributes("disabled")).toBeUndefined());
    await wrapper.find("[data-test=scan-ack]").trigger("click");
    await vi.waitFor(() => expect(posted).toBeDefined());
    expect(posted).toMatchObject({ kind: "trivy", target: "prom", rules: ["CVE-2"], note: "Docker client code, unused" });
    const days = (new Date(String(posted!.until)).getTime() - Date.now()) / 86_400_000;
    expect(Math.round(days)).toBe(90);

    await wrapper.find("[data-test=scan-ack-withdraw]").trigger("click");
    await vi.waitFor(() => expect(removed).toBe("ack1"));
    wrapper.unmount();
  });
});

describe("SecurityScansAsync removing a scan", () => {
  stubGlobals();
  let removed: URLSearchParams | undefined;
  setupMockServer([
    http.get(`${API}/ops/security-scans`, () =>
      HttpResponse.json({
        scans: [scan({ id: "old", target: "prom/prometheus:v3.5.0", image: "prom/prometheus:v3.5.0", image_digest: "sha256:abc" })],
        acks: [],
      }),
    ),
    http.get(`${API}/ops/security-scans/history`, () => HttpResponse.json({ scans: [] })),
    http.delete(`${API}/ops/security-scans`, ({ request }) => {
      removed = new URL(request.url).searchParams;
      return HttpResponse.json({ reports: 3 });
    }),
  ]);

  it("shows the image as scanned, and removes the scan after asking once more", async () => {
    await router.push("/ops/security");
    const wrapper = mountTestApp(SecurityScansAsync, { attachTo: document.body });
    await vi.waitFor(() => expect(wrapper.find("[data-test=scan-row]").exists()).toBe(true));
    await wrapper.find("[data-test=scan-row]").trigger("click");
    await vi.waitFor(() => expect(wrapper.find("[data-test=scan-image]").text()).toBe("prom/prometheus:v3.5.0"));

    expect(wrapper.find("[data-test=scan-remove-confirm]").exists()).toBe(false);
    await wrapper.find("[data-test=scan-remove-start]").trigger("click");
    await wrapper.find("[data-test=scan-remove-confirm]").trigger("click");
    await vi.waitFor(() => expect(removed).toBeDefined());
    expect(Object.fromEntries(removed!)).toEqual({ kind: "trivy", target: "prom/prometheus:v3.5.0" });
    wrapper.unmount();
  });
});
