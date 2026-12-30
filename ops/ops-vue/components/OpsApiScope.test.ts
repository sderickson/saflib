import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";
import type { Component } from "vue";
import { setupMockServer } from "@saflib/sdk/testing/mock";
import { stubGlobals } from "@saflib/vue/testing";
import OpsApiScope from "#components/OpsApiScope.vue";
import { router } from "#internal/pages/test_router.ts";
import BackupsAsync from "#pages/BackupsAsync.vue";
import IssuesAsync from "#pages/IssuesAsync.vue";
import SecurityScansAsync from "#pages/SecurityScansAsync.vue";
import { mountTestApp } from "#test-app.ts";

const at = "2026-01-02T00:00:00.000Z";
const issue = {
  id: "i1",
  fingerprint: "f",
  level: "error",
  kind: "server",
  service_name: "shop",
  operation_name: null,
  first_seen: at,
  last_seen: at,
  count: 1,
  window_count: 1,
  first_seen_version: null,
  last_seen_version: null,
  status: "open",
  status_note: null,
  status_changed_at: null,
  status_changed_by: null,
  resolved_in_version: null,
  ignored_until: null,
  untrusted: { title: "Boom" },
};
const scan = {
  id: "s1",
  kind: "trivy",
  target: "app",
  status: "fail",
  summary: { critical: 1, high: 0, medium: 0, low: 0, info: 0 },
  ran_at: at,
  received_at: at,
  reported_by: "t",
  commit: null,
  image: null,
  image_digest: null,
  report_url: null,
  stale: false,
  untrusted: { findings: [{ severity: "critical", title: "Bad library", rule: "CVE-1", effect: "fail" }] },
};

describe("OpsApiScope", () => {
  stubGlobals();
  // Only the scoped address answers: a request to the product's own API fails the test.
  setupMockServer([
    http.get("*/api/shop/ops/issues", () => HttpResponse.json({ issues: [issue] })),
    http.get("*/api/shop/ops/issues/i1/occurrences", () => HttpResponse.json({ occurrences: [] })),
    http.get("*/api/shop/ops/security-scans/history", () => HttpResponse.json({ scans: [] })),
    http.get("*/api/shop/ops/security-scans", () => HttpResponse.json({ scans: [scan], acks: [] })),
    http.get("*/api/shop/ops/backups", () => HttpResponse.json({ configured: true, retention_days: 30, backups: [], databases: [] })),
  ]);

  const mount = async (page: Component, path: string) => {
    await router.push(path);
    return mountTestApp(
      { components: { OpsApiScope, page }, template: `<OpsApiScope base-path="/api/shop" read-only><page /></OpsApiScope>` },
      { attachTo: document.body },
    );
  };

  it("leaves out triage on issues", async () => {
    const wrapper = await mount(IssuesAsync, "/ops/issues");
    await vi.waitFor(() => expect(wrapper.text()).toContain("Boom"));
    await wrapper.find(".issues-row__title").trigger("click");
    await vi.waitFor(() => expect(wrapper.find("[data-test=issue-occurrence]").exists()).toBe(true));
    for (const name of ["issues-bulk", "issue-resolve", "issue-reopen"]) {
      expect(wrapper.find(`[data-test=${name}]`).exists(), name).toBe(false);
    }
    expect(wrapper.find("input").exists()).toBe(false);
  });

  it("leaves out acknowledging and removing on scans", async () => {
    const wrapper = await mount(SecurityScansAsync, "/ops/security");
    await vi.waitFor(() => expect(wrapper.find("[data-test=scan-row]").exists()).toBe(true));
    await wrapper.find("[data-test=scan-row]").trigger("click");
    await vi.waitFor(() => expect(wrapper.text()).toContain("Bad library"));
    for (const name of ["scan-ack-bar", "scan-finding-select", "scan-remove"]) {
      expect(wrapper.find(`[data-test=${name}]`).exists(), name).toBe(false);
    }
  });

  it("leaves out running a backup", async () => {
    const wrapper = await mount(BackupsAsync, "/");
    await vi.waitFor(() => expect(wrapper.find("[data-test=backups-calendar]").exists()).toBe(true));
    expect(wrapper.find("[data-test=backups-run]").exists()).toBe(false);
  });
});
