import { describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { agentJobsHandlers, fakeAgentJob } from "@saflib/dev-site-sdk/requests/agent-jobs/index.fakes";
import { setupMockServer } from "@saflib/sdk/testing/mock";
import { stubGlobals } from "@saflib/vue/testing";
import AgentJobsPage from "./AgentJobsPage.vue";
import { mountTestApp } from "../test-app.ts";
import { router } from "./test_router.ts";

const at = "2026-01-02T00:00:00.000Z";
const jobs = [
  fakeAgentJob({ memory_mb: 75, stage: { name: "review", detail: null }, fetched_commit: "abcdef1234567" }),
  fakeAgentJob({ id: "blog-1", target: "blog", title: "Add tags", stage: { name: "landing", detail: "CI running: unit-tests" } }),
  fakeAgentJob({ id: "blog-2", target: "blog", title: "Old one", stage: { name: "done", detail: "Running in Blog." } }),
];
const events = [
  { n: 1, at, kind: "you" as const, text: "Fix it" },
  { n: 2, at, kind: "tool" as const, text: "Bash: List files", detail: "ls -la" },
  { n: 3, at, kind: "agent" as const, text: "It's **fixed**." },
];

describe("AgentJobsPage", () => {
  stubGlobals();
  const landing = { repo: "@blog", branch: "agent/shop-1", status: "running", log: "waiting for CI to start" };
  const landings = http.get("*/api/landings", () => HttpResponse.json({ problem: null, landings: [landing] }));
  const server = setupMockServer([...agentJobsHandlers({ jobs, events }).handlers, landings, http.get("*/api/deployments", () => HttpResponse.json({ problem: null, deployments: [] }))]);

  const mount = async (text: string, props: object = {}) => {
    const wrapper = mountTestApp(AgentJobsPage, { propsData: { subdomain: "test", ...props } });
    await vi.waitFor(() => expect(wrapper.text()).toContain(text));
    return wrapper;
  };

  it("lists every job with what's next for it", async () => {
    const items = (await mount("Add tags")).findAll("[data-test=job-nav]");
    expect(items.map((item) => item.attributes("href"))).toEqual(["/jobs/shop-1", "/jobs/blog-1", "/jobs/blog-2"]);
    expect(items[0]!.text()).toMatch(/shop-1.*75 MB.*Fix it.*Review/s);
    expect(items[1]!.text()).toMatch(/Add tags.*Landing.*CI running: unit-tests/s);
    expect(items[2]!.text()).toContain("Done: delete");
  });

  it("starts one agent on one repository", async () => {
    const { handlers, created } = agentJobsHandlers({ jobs: [] });
    server.use(...handlers);
    const wrapper = await mount("Start agent", { initialTarget: "shop" });
    await wrapper.find("textarea").setValue("Bump the image");
    await wrapper.find("form").trigger("submit");
    await vi.waitFor(() => expect(created).toEqual([{ target: "shop", message: "Bump the image", model: "claude-opus-5-6", base: "main", stack: null, proposal: null }]));
  });

  it("triages every product, and fills in a job from what it proposes", async () => {
    const proposal = { id: "logs", target: "shop", title: "Fix the logs", message: "Mask them.", items: ["store: issue 1"], names: [], job: null };
    const triage = fakeAgentJob({ id: "triage-1", target: "triage", proposals: [proposal] });
    const { handlers, created } = agentJobsHandlers({ jobs: [triage] });
    server.use(...handlers);
    await (await mount("Start agent")).find("[data-test=triage]").trigger("click");
    await vi.waitFor(() => expect(created[0]).toMatchObject({ target: "triage", message: expect.stringContaining("every product's ops data") }));

    const open = await mount("Fix the logs", { selected: "triage-1" });
    await open.find("[data-test=proposal] button").trigger("click");
    await vi.waitFor(() => expect(open.find("[data-test=proposal] a").attributes("href")).toBe("/jobs?from=triage-1&proposal=logs"));

    const form = await mount("Start agent", { proposed: { job: "triage-1", id: "logs" } });
    expect(form.find("textarea").element.value).toBe("Mask them.");
    await form.find("form").trigger("submit");
    await vi.waitFor(() => expect(created[1]).toMatchObject({ target: "shop", message: "Mask them.", proposal: { job: "triage-1", id: "logs" } }));
  });

  it("shows the job that's open, what's next, and sends it a reply", async () => {
    const { handlers, sent } = agentJobsHandlers({ jobs, events });
    server.use(...handlers);
    const panel = (await mount("fixed", { selected: "shop-1" })).find("[data-test=agent-job]");
    expect(panel.find("[data-test=job-stage]").text()).toContain("Ready for you to review.");
    expect(panel.find("[data-test=job-stage] a").attributes("href")).toBe("/review?repo=@shop&head=agent/shop-1");
    expect(panel.text()).toContain("ls -la");
    expect(panel.find("strong").text()).toBe("fixed");
    await panel.find("textarea").setValue("Add a test");
    await panel.find("form").trigger("submit");
    await vi.waitFor(() => expect(sent).toEqual(["Add a test"]));
  });

  it("runs a product from a job, and says where it is", async () => {
    const { handlers, ran } = agentJobsHandlers({ jobs });
    server.use(...handlers);
    const buttons = (await mount("Run store", { selected: "shop-1" })).findAll("[data-test=job-run] button");
    expect(buttons.map((button) => button.text())).toEqual(["Run store", "Run checkout"]);
    await buttons[1]!.trigger("click");
    await vi.waitFor(() => expect(ran).toEqual(["checkout/dev"]));

    const run = { stack: "store/dev", status: "running" as const, url: "http://store.docker.localhost:8110", problem: null };
    const running = agentJobsHandlers({ jobs: [fakeAgentJob({ id: "shop-9", run })] });
    server.use(...running.handlers);
    const bar = (await mount("Running at", { selected: "shop-9" })).find("[data-test=job-run]");
    expect(bar.find("a").attributes("href")).toBe(run.url);
    await bar.findAll("button").at(-1)!.trigger("click");
    await vi.waitFor(() => expect(running.ran).toEqual(["stopped"]));
  });

  it("shows how landing is going, and offers to delete a job that's done", async () => {
    const busy = await mount("waiting for CI to start", { selected: "blog-1" });
    expect(busy.find("[data-test=job-stage] [data-test=land]").exists()).toBe(true);
    const done = await mount("Running in Blog.", { selected: "blog-2" });
    expect(done.find("[data-test=job-stage] button").text()).toBe("Delete");
  });

  it("cancels a landing", async () => {
    const job = fakeAgentJob({ stage: { name: "landing", detail: "CI running" } });
    const running = { repo: "@shop", branch: job.branch, status: "running", log: "" };
    const asked = vi.fn();
    server.use(
      ...agentJobsHandlers({ jobs: [job] }).handlers,
      http.get("*/api/landings", () => HttpResponse.json({ problem: null, landings: [running] })),
      http.put("*/api/landings/cancel", async ({ request }) => (asked(await request.json()), HttpResponse.json({ landing: running }))),
    );
    const wrapper = await mount("Cancel", { selected: "shop-1" });
    await wrapper.find("[data-test=cancel-landing]").trigger("click");
    await vi.waitFor(() => expect(wrapper.text()).toContain("It stops after the step it's on"));
    expect(asked).toHaveBeenCalledWith({ repo: "@shop", branch: job.branch });
  });

  it("deploys what has landed, once its plan has been seen", async () => {
    const plan = { commit: "c0ffee0000", deploys: [{ dir: "shop/deploy", changes: ["shop-http"], from: "abc123" }], skipped: [], warnings: ["It changes a database."] };
    const deployment = { repo: "@shop", branch: null, status: "waiting", plan, log: "", ended_at: null as string | null };
    let latest: (typeof deployment)[] = [];
    const asked: unknown[] = [];
    server.use(
      ...agentJobsHandlers({ jobs: [fakeAgentJob({ stage: { name: "deploy", detail: null } })] }).handlers,
      http.get("*/api/deployments", () => HttpResponse.json({ problem: null, deployments: latest })),
      http.post("*/api/deployments", async ({ request }) => (asked.push(await request.json()), (latest = [deployment]), HttpResponse.json({ deployment }))),
      http.put("*/api/deployments/confirm", async ({ request }) => {
        asked.push(await request.json());
        latest = [{ ...deployment, status: "deployed", ended_at: new Date().toISOString() }];
        return HttpResponse.json({ deployment: latest[0] });
      }),
    );
    const wrapper = await mount("Shows what would change", { selected: "shop-1" });
    await wrapper.find("[data-test=deploy] button").trigger("click");
    await vi.waitFor(() => expect(wrapper.find("[data-test=deploy-plan]").text()).toMatch(/shop\/deploy: shop-http.*changes a database/s));
    await wrapper.find("[data-test=confirm-deploy]").trigger("click");
    await vi.waitFor(() => expect(wrapper.find("[data-test=deploy]").text()).toContain("Deployed."));
    expect(asked).toEqual([{ repo: "@shop" }, { repo: "@shop", commit: "c0ffee0000" }]);
  });

  it("offers to deploy an approved branch before it lands, unless another is on its way", async () => {
    const waiting = { repo: "@shop", branch: "other", status: "deploying", plan: null, log: "", ended_at: null };
    let latest: object[] = [];
    server.use(
      ...agentJobsHandlers({ jobs: [fakeAgentJob({ stage: { name: "land", detail: "Running in Shop, without having landed." } })] }).handlers,
      http.get("*/api/deployments", () => HttpResponse.json({ problem: null, deployments: latest })),
    );
    const wrapper = await mount("Deploy without landing", { selected: "shop-1" });
    expect(wrapper.find("[data-test=job-stage]").text()).toContain("Running in Shop, without having landed.");
    latest = [waiting];
    expect((await mount("other is being deployed", { selected: "shop-1" })).find("[data-test=deploy] button").exists()).toBe(false);
  });

  it("cleans up branches that are all done, saying which can't be", async () => {
    const branch = (name: string) => ({ id: `shop:${name}`, target: "shop", branch: name, title: name, head: `${name}-head`, stage: { name: "done" as const, detail: "Landed." } });
    let branches = [branch("one"), branch("two")];
    server.use(
      http.get("*/api/agent-jobs", () => HttpResponse.json({ problem: null, targets: [], jobs: [], branches, deleted: [] })),
      http.put("*/api/landed-branches/delete", async ({ request }) => {
        const body = (await request.json()) as { branch: string; head: string };
        if (body.branch === "two") return HttpResponse.json({ message: "two is checked out in /src/shop." }, { status: 409 });
        branches = branches.filter(({ head }) => head !== body.head);
        return HttpResponse.json({});
      }),
    );
    const wrapper = await mount("To clean up");
    expect(wrapper.findAll("[data-test=job-nav]")).toHaveLength(0);
    await wrapper.find("[data-test=landed-branches] button").trigger("click");
    await vi.waitFor(() => expect(wrapper.find("[data-test=landed-branches]").text()).toContain("two is checked out in /src/shop."));
    await vi.waitFor(() => expect(wrapper.find("[data-test=landed-branches]").text()).not.toContain("shop: one"));
  });

  it("sends the agent what went wrong with its landing", async () => {
    const job = fakeAgentJob({ stage: { name: "land-failed", detail: "CI failed" } });
    const { handlers, sent } = agentJobsHandlers({ jobs: [job] });
    const log = "What failed in CI:\na.ts: error TS1";
    server.use(...handlers, http.get("*/api/landings", () => HttpResponse.json({ problem: null, landings: [{ repo: "@shop", branch: job.branch, status: "failed", log }] })));
    const wrapper = await mount("Send this to the agent", { selected: "shop-1" });
    await wrapper.find("[data-test=send-failure]").trigger("click");
    await vi.waitFor(() => expect(sent).toEqual([expect.stringContaining("a.ts: error TS1")]));
  });

  it("goes to a new job once the open one is deleted", async () => {
    let left = jobs;
    server.use(
      http.get("*/api/agent-jobs", () => HttpResponse.json({ problem: null, targets: [], jobs: left, branches: [], deleted: [] })),
      http.delete("*/api/agent-jobs/:id", ({ params }) => {
        left = left.filter(({ id }) => id !== params.id);
        return new HttpResponse(null, { status: 204 });
      }),
    );
    const replace = vi.spyOn(router, "replace");
    const wrapper = await mount("Running in Blog.", { selected: "blog-2" });
    expect(replace).not.toHaveBeenCalled();
    await wrapper.find("[data-test=job-stage] button").trigger("click");
    await vi.waitFor(() => expect(replace).toHaveBeenCalledWith("/jobs"));
    replace.mockRestore();
  });

  it("has the branches under review that no agent works on, until they're hidden", async () => {
    const branch = { id: "shop:new-cart/2", target: "shop", branch: "new-cart/2", title: "A new cart", head: "abcdef1234567", stage: { name: "review" as const, detail: null } };
    const document = { branch: branch.branch, title: branch.title, overview: "Why it's **new**.", bundles: [] };
    server.use(
      ...agentJobsHandlers({ jobs, branches: [branch] }).handlers,
      http.get("*/api/review/narrative", () => HttpResponse.json({ narrative: document, unassigned: [], submodules: [] })),
    );
    const replace = vi.spyOn(router, "replace");
    const wrapper = await mount("Why it's new.", { selected: branch.id });
    const items = () => wrapper.findAll("[data-test=job-nav]");
    expect(items()).toHaveLength(4);
    expect(items()[3]!.text()).toMatch(/new-cart\/2.*shop.*A new cart.*Review/s);
    expect(items()[3]!.attributes("href")).toBe("/jobs/shop%3Anew-cart%2F2");
    const panel = wrapper.find("[data-test=reviewed-branch]");
    expect(panel.find("[data-test=job-stage] a").attributes("href")).toBe("/review?repo=@shop&head=new-cart/2");
    await panel.find("button").trigger("click");
    await vi.waitFor(() => expect(replace).toHaveBeenCalledWith("/jobs"));
    expect(items()).toHaveLength(3);
    replace.mockRestore();
    localStorage.clear();
  });

  it("brings back a deleted job", async () => {
    const restored = vi.fn();
    server.use(
      ...agentJobsHandlers({ jobs: [], deleted: [{ id: "shop-1", title: "Fix it", deleted_at: at }] }).handlers,
      http.put("*/api/agent-jobs/:id/restore", ({ params }) => (restored(params.id), HttpResponse.json({ job: jobs[0] }))),
    );
    const push = vi.spyOn(router, "push").mockResolvedValue(undefined);
    const wrapper = await mount("Deleted shop-1");
    await wrapper.find("[data-test=deleted-jobs] button").trigger("click");
    await vi.waitFor(() => expect(push).toHaveBeenCalledWith("/jobs/shop-1"));
    expect(restored).toHaveBeenCalledWith("shop-1");
    push.mockRestore();
  });

  it("says what to do when there's no runner", async () => {
    server.use(...agentJobsHandlers({ problem: "Start it with saf-dev-site up.", jobs: [] }).handlers);
    const wrapper = await mount("saf-dev-site up");
    expect(wrapper.find("form").exists()).toBe(false);
  });
});
