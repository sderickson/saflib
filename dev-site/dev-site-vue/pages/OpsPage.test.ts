import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";
import { fakeOpsProduct, opsProductsHandlers } from "@saflib/dev-site-sdk/requests/ops-products/index.fakes";
import { setupMockServer } from "@saflib/sdk/testing/mock";
import { stubGlobals } from "@saflib/vue/testing";
import OpsPage from "./OpsPage.vue";
import { mountTestApp } from "../test-app.ts";

const behind = { commit: "fedcba9876543", date: "2026-01-02T00:00:00.000Z", subject: "Mask codes", behind: 22, days_behind: 12 };
const products = [
  fakeOpsProduct({ id: "blog", name: "Blog", repo: "blog", state: "unreachable", message: "HTTP 502", tone: "bad", tiles: [] }),
  fakeOpsProduct({
    tone: "bad",
    target: "store",
    last_deploy: { at: "2026-01-02T00:00:00.000Z", commit: "abc", compared: "behind" },
    saflib: behind,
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

  it("puts products under their repository, with its saflib and one way to deploy them", async () => {
    server.use(
      ...opsProductsHandlers([
        fakeOpsProduct({ id: "store", name: "Store", repo: "store", target: "store", saflib: behind, tone: "bad" }),
        fakeOpsProduct({ id: "blog", name: "Blog", repo: "blog" }),
        fakeOpsProduct({ id: "forum", name: "Forum", repo: "store", target: "store", saflib: behind }),
      ]),
    );
    const groups = (await mount("Forum")).findAll("tbody");
    expect(groups.map((group) => group.findAll("[data-test=ops-row] th").map((cell) => cell.text()))).toEqual([["Store", "Forum"], ["Blog"]]);
    expect(groups[0]!.find("[data-test=ops-repo]").text()).toContain("saflib is 22 commits, 12 days behind");
    expect(groups[0]!.findAll("button")).toHaveLength(1);
    expect(groups[1]!.find("button").exists()).toBe(false); // The job runner doesn't know its repository.
  });

  it("says what's out of date, and deploys its repository from there", async () => {
    const asked: unknown[] = [];
    server.use(
      http.post("*/api/deployments", async ({ request }) => {
        asked.push(await request.json());
        return HttpResponse.json({ deployment: { repo: "@store", branch: null, status: "checking", comparison: null, plan: null, log: "", ended_at: null } });
      }),
    );
    const wrapper = await mount("Shop");
    expect(wrapper.findAll("[data-test=ops-deploy]")[1]!.text()).toContain("Out of date");
    const button = await vi.waitFor(() => wrapper.get("[data-test=deploy] button"));
    await button.trigger("click");
    await vi.waitFor(() => expect(asked).toEqual([{ repo: "@store" }]));
  });

  it("says what was deployed, at the end of its log", async () => {
    vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(900);
    const plan = { commit: "abc", deploys: [{ dir: "blog/deploy", changes: ["app"], from: null }], skipped: [], warnings: [], servers: ["box"] };
    server.use(http.get("*/api/deployments", () => HttpResponse.json({ problem: null, deployments: [{ repo: "@store", branch: null, status: "deployed", comparison: null, plan, log: "== up", ended_at: new Date().toISOString() }] })));
    const wrapper = await mount("Deployed blog/deploy. Anything else already matched.");
    expect(wrapper.get("pre").element.scrollTop).toBe(900);
  });

  it("shows a deploy that's going on already", async () => {
    server.use(http.get("*/api/deployments", () => HttpResponse.json({ problem: null, deployments: [{ repo: "@store", branch: "topic", status: "deploying", comparison: null, plan: null, log: "== up", ended_at: null }] })));
    const wrapper = await mount("Deploying. You can look at other things.");
    expect(wrapper.find("[data-test=cancel-deploy]").text()).toBe("Cancel");
    expect(wrapper.get("[data-test=deploy]").text()).toContain("topic:");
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
