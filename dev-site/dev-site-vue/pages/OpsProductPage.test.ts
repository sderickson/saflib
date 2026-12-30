import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fakeOpsProduct, opsProductsHandlers } from "@saflib/dev-site-sdk/requests/ops-products/index.fakes";
import { setupMockServer } from "@saflib/sdk/testing/mock";
import { stubGlobals } from "@saflib/vue/testing";
import OpsProductPage from "./OpsProductPage.vue";
import { autoUnmountEachTest, mountTestApp } from "../test-app.ts";
import { router } from "./test_router.ts";

const alertOf = (name: string) => ({
  id: "a1",
  fingerprint: "f",
  alertname: name,
  severity: "warning",
  status: "firing",
  labels: {},
  starts_at: "2026-01-02T00:00:00.000Z",
  ends_at: null,
  last_received_at: "2026-01-02T00:00:00.000Z",
  acked_at: null,
  acked_by: null,
  resolved_by: null,
  untrusted: { annotations: {} },
});

describe("OpsProductPage", () => {
  stubGlobals();
  autoUnmountEachTest();
  const products = [
    fakeOpsProduct(),
    fakeOpsProduct({ id: "blog", name: "Blog" }),
    fakeOpsProduct({ id: "down", name: "Down", state: "unreachable", message: "HTTP 502", tone: "bad" }),
  ];
  setupMockServer([
    ...opsProductsHandlers(products),
    http.get("*/api/ops/products/:id/ops/alerts", ({ params }) =>
      HttpResponse.json({ alerts: [alertOf(params.id === "shop" ? "ShopAlert" : "BlogAlert")] }),
    ),
  ]);

  beforeEach(() => router.push("/"));

  const mount = async (product: string) => {
    await router.push(`/ops/${product}/alerts`);
    return mountTestApp(
      { components: { OpsProductPage }, template: `<OpsProductPage subdomain="test" :product="$route.params.product" />` },
      { attachTo: document.body },
    );
  };

  it("shows the product's own page, without the buttons that change something", async () => {
    const wrapper = await mount("shop");
    await vi.waitFor(() => expect(wrapper.text()).toContain("ShopAlert"));
    expect(wrapper.find("[data-test=alert-ack]").exists()).toBe(false);
    expect(wrapper.find("[data-test=alert-resolve]").exists()).toBe(false);
  });

  it("doesn't carry one product's data over to the next", async () => {
    const wrapper = await mount("shop");
    await vi.waitFor(() => expect(wrapper.text()).toContain("ShopAlert"));
    await router.push("/ops/blog/alerts");
    await vi.waitFor(() => expect(wrapper.text()).toContain("BlogAlert"));
    expect(wrapper.text()).not.toContain("ShopAlert");
  });

  it("says why when the product isn't answering", async () => {
    const wrapper = await mount("down");
    await vi.waitFor(() => expect(wrapper.find("[data-test=ops-product-problem]").text()).toContain("HTTP 502"));
  });
});
