import { http, HttpResponse } from "msw";
import type { AgentJobEvent, DevSiteRequestBody, DevSiteResponseBody, ReviewedBranch } from "@saflib/dev-site-spec";

type Listed = DevSiteResponseBody["listAgentJobs"][200];
type ListedJob = Listed["jobs"][number];

/** An idle job with nothing on its branch, with whatever a test wants different. */
export function fakeAgentJob(over: Partial<ListedJob> = {}): ListedJob {
  return {
    id: "shop-1",
    target: "shop",
    title: "Fix it",
    branch: "agent/shop-1",
    model: "claude-opus-5-6",
    status: "idle",
    created_at: "2026-01-02T00:00:00.000Z",
    fetched_commit: null,
    memory_mb: null,
    run: null,
    proposals: null,
    stage: { name: "reply", detail: null },
    ...over,
  };
}

/** MSW handlers for agent jobs on a shop's and a blog's repositories, and what they were asked to do. */
export function agentJobsHandlers(
  state: { problem?: string; jobs: ListedJob[]; branches?: ReviewedBranch[]; deleted?: Listed["deleted"]; events?: AgentJobEvent[] },
  origin = "http://test.localhost:3000",
) {
  const created: DevSiteRequestBody["createAgentJob"][] = [];
  const sent: string[] = [];
  const ran: string[] = [];
  const url = `${origin}/api/agent-jobs`;
  const find = (id: unknown) => state.jobs.find((job) => job.id === id)!;
  const handlers = [
    http.get(url, () => {
      const targets = [
        { id: "shop", name: "shop", stacks: ["store/dev", "checkout/dev"], products: [{ id: "store", name: "Store" }, { id: "checkout", name: "Checkout" }] },
        { id: "blog", name: "blog", stacks: ["blog/dev"], products: [{ id: "blog", name: "Blog" }] },
      ];
      return HttpResponse.json<DevSiteResponseBody["listAgentJobs"][200]>({ problem: state.problem ?? null, targets, jobs: state.jobs, branches: state.branches ?? [], deleted: state.deleted ?? [] });
    }),
    http.post(url, async ({ request }) => {
      const body = (await request.json()) as DevSiteRequestBody["createAgentJob"];
      created.push(body);
      return HttpResponse.json({ job: fakeAgentJob({ id: `${body.target}-1`, target: body.target }) });
    }),
    http.get(`${url}/:id`, ({ params, request }) => {
      const after = Number(new URL(request.url).searchParams.get("after"));
      const events = (state.events ?? []).filter((event) => event.n > after);
      return HttpResponse.json<DevSiteResponseBody["getAgentJob"][200]>({ job: find(params.id), events, run_log: "" });
    }),
    http.put(`${url}/:id/run`, async ({ params, request }) => {
      ran.push(((await request.json()) as { stack: string }).stack);
      return HttpResponse.json({ job: find(params.id) });
    }),
    http.delete(`${url}/:id/run`, ({ params }) => {
      ran.push("stopped");
      return HttpResponse.json({ job: find(params.id) });
    }),
    http.post(`${url}/:id/messages`, async ({ params, request }) => {
      sent.push(((await request.json()) as { message: string }).message);
      return HttpResponse.json({ job: find(params.id) });
    }),
  ];
  return { handlers, created, sent, ran };
}
