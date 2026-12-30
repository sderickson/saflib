import { describe, expect, it, vi } from "vitest";
import { agentJobsHandlers, fakeAgentJob } from "@saflib/dev-site-sdk/requests/agent-jobs/index.fakes";
import { setupMockServer } from "@saflib/sdk/testing/mock";
import { stubGlobals } from "@saflib/vue/testing";
import AgentJobsPage from "./AgentJobsPage.vue";
import { mountTestApp } from "../test-app.ts";

const at = "2026-01-02T00:00:00.000Z";
const idle = {
  jobs: [fakeAgentJob({ memory_mb: 75 })],
  events: [
    { n: 1, at, kind: "you" as const, text: "Fix it" },
    { n: 2, at, kind: "tool" as const, text: "Bash: List files", detail: "ls -la" },
    { n: 3, at, kind: "agent" as const, text: "It's **fixed**." },
  ],
};

describe("AgentJobsPage", () => {
  stubGlobals();
  const server = setupMockServer(agentJobsHandlers(idle).handlers);

  const mount = async (text: string) => {
    const wrapper = mountTestApp(AgentJobsPage, { propsData: { subdomain: "test", initialTarget: "shop" } });
    await vi.waitFor(() => expect(wrapper.text()).toContain(text));
    return wrapper;
  };

  it("starts the same work on each product chosen", async () => {
    const { handlers, created } = agentJobsHandlers({ jobs: [] });
    server.use(...handlers);
    const wrapper = await mount("No jobs yet");
    await wrapper.find("textarea").setValue("Bump the image");
    await wrapper.findAll("input[type=checkbox]")[1]!.setValue(true);
    expect(wrapper.text()).toContain("Start 2 agents");
    await wrapper.find("form").trigger("submit");
    const same = { message: "Bump the image", model: "claude-opus-5-6", base: "main" };
    await vi.waitFor(() => expect(created).toEqual([{ target: "shop", ...same }, { target: "blog", ...same }]));
  });

  it("shows a job's conversation, and sends a reply", async () => {
    const { handlers, sent } = agentJobsHandlers(idle);
    server.use(...handlers);
    const panel = (await mount("fixed")).find("[data-test=agent-job]");
    expect(panel.text()).toContain("Your turn");
    expect(panel.text()).toContain("75 MB");
    expect(panel.text()).toContain("ls -la");
    expect(panel.find("strong").text()).toBe("fixed");
    await panel.find("textarea").setValue("Add a test");
    await panel.find("form").trigger("submit");
    await vi.waitFor(() => expect(sent).toEqual(["Add a test"]));
  });

  it("shows how far behind each product's saflib is, and has an agent update", async () => {
    const { handlers, updated } = agentJobsHandlers(idle);
    server.use(...handlers);
    const wrapper = await mount("fixed");
    const rows = wrapper.findAll("[data-test=saflib-versions] tbody tr").map((row) => row.text());
    expect(rows[0]).toMatch(/Shop.*2 commits.*fedcba987.*Mask codes/);
    expect(rows[1]).toMatch(/Blog.*Up to date.*Bump the image/);
    await wrapper.findAll("button").find((button) => button.text() === "Update saflib")!.trigger("click");
    await vi.waitFor(() => expect(updated).toEqual(["shop-1"]));
  });

  it("says what to do when there's no runner", async () => {
    server.use(...agentJobsHandlers({ problem: "Start it with saf-dev-site up.", jobs: [] }).handlers);
    const wrapper = await mount("saf-dev-site up");
    expect(wrapper.find("form").exists()).toBe(false);
  });
});
