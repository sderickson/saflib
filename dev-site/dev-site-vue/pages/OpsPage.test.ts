import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";
import { fakeOpsProduct, opsProductsHandlers } from "@saflib/dev-site-sdk/requests/ops-products/index.fakes";
import { setupMockServer } from "@saflib/sdk/testing/mock";
import { stubGlobals } from "@saflib/vue/testing";
import OpsPage from "./OpsPage.vue";
import { mountTestApp } from "../test-app.ts";

const products = [
  fakeOpsProduct({ id: "blog", name: "Blog", state: "unreachable", message: "HTTP 502", tone: "bad", tiles: [] }),
  fakeOpsProduct({
    tone: "bad",
    target: "store",
    last_deploy: { at: "2026-01-02T00:00:00.000Z", commit: "abc", compared: "behind" },
    saflib: { commit: "fedcba9876543", date: "2026-01-02T00:00:00.000Z", subject: "Mask codes", behind: 22, days_behind: 12 },
    tiles: [{ key: "issues", group: "system", label: "Issues", value: "2 open issues", detail: "", tone: "bad" }],
    attention: [
      { kind: "issues", key: "issues", summary: "2 open issues: Boom", tone: "bad" },
      { kind: "tile", key: "jobs", summary: "Jobs: 3 failed", tone: "bad" },
    ],
  }),
];

describe("OpsPage", () => {
  stubGlobals();
  const server = setupMockServer([...opsProductsHandlers(products), http.get("*/api/deployments", () => HttpResponse.json({ problem: null, deployments: [] }))]);

  const mount = async (text: string) => {
    const wrapper = mountTestApp(OpsPage, { propsData: { subdomain: "test" } });
    await vi.waitFor(() => expect(wrapper.text()).toContain(text));
    return wrapper;
  };

  it("gives each product a row, in the order the server ranked them", async () => {
    const rows = (await mount("Shop")).findAll("[data-test=ops-row]");
    expect(rows).toHaveLength(2);
    expect(rows[0]!.text()).toContain("Blog");
    expect(rows[0]!.text()).toContain("Not answering");
    expect(rows[0]!.text()).toContain("HTTP 502");
    expect(rows[1]!.text()).toContain("2 open issues");
  });

  it("says how far behind each product's saflib is", async () => {
    const cells = (await mount("Shop")).findAll("[data-test=ops-saflib]").map((cell) => cell.text());
    expect(cells).toEqual(["–", "22 commits, 12 days"]);
  });

  it("says what's out of date, and deploys its repository from there", async () => {
    const asked: unknown[] = [];
    server.use(
      http.post("*/api/deployments", async ({ request }) => {
        asked.push(await request.json());
        return HttpResponse.json({ deployment: { repo: "@store", branch: null, status: "checking", plan: null, log: "", ended_at: null } });
      }),
    );
    const wrapper = await mount("Shop");
    const cells = wrapper.findAll("[data-test=ops-deploy]");
    expect(cells[0]!.find("button").exists()).toBe(false); // Its repository isn't known.
    expect(cells[1]!.text()).toContain("Out of date");
    await cells[1]!.find("button").trigger("click");
    await vi.waitFor(() => expect(asked).toEqual([{ repo: "@store" }]));
    expect(wrapper.find("[data-test=ops-deploy-panel]").text()).toContain("Deploying store, with all its products: Shop.");
  });

  it("shows a deploy that's going on already", async () => {
    server.use(http.get("*/api/deployments", () => HttpResponse.json({ problem: null, deployments: [{ repo: "@store", branch: "topic", status: "deploying", plan: null, log: "== up", ended_at: null }] })));
    const wrapper = await mount("Deploying. You can look at other things.");
    expect(wrapper.find("[data-test=cancel-deploy]").text()).toBe("Cancel");
  });

  it("lists other trouble without repeating what a column shows", async () => {
    const row = (await mount("Shop")).findAll("[data-test=ops-row]")[1]!;
    expect(row.text()).toContain("Jobs: 3 failed");
    expect(row.text()).not.toContain("Boom");
  });

  it("says how to start the dev site when it has no products", async () => {
    server.use(...opsProductsHandlers(null));
    const wrapper = await mount("saf-dev-site up");
    expect(wrapper.find("table").exists()).toBe(false);
  });
});
