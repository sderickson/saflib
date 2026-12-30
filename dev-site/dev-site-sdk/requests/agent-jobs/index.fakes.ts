import { http, HttpResponse } from "msw";
import type { AgentJob, AgentJobEvent, DevSiteRequestBody, DevSiteResponseBody } from "@saflib/dev-site-spec";

/** An idle job, with whatever a test wants different. */
export function fakeAgentJob(over: Partial<AgentJob> = {}): AgentJob {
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
    ...over,
  };
}

const latest = { commit: "0123456789abc", date: "2026-01-02T12:00:00.000Z", subject: "Bump the image", behind: 0 };

/** MSW handlers for agent jobs on a shop and a blog, and what they were asked to do. */
export function agentJobsHandlers(
  state: { problem?: string; jobs: AgentJob[]; events?: AgentJobEvent[] },
  origin = "http://test.localhost:3000",
) {
  const created: DevSiteRequestBody["createAgentJob"][] = [];
  const sent: string[] = [];
  const updated: string[] = [];
  const url = `${origin}/api/agent-jobs`;
  const find = (id: unknown) => state.jobs.find((job) => job.id === id)!;
  const handlers = [
    http.get(url, () => {
      const targets = [
        { id: "shop", name: "Shop", saflib: { ...latest, commit: "fedcba9876543", subject: "Mask codes", behind: 2 } },
        { id: "blog", name: "Blog", saflib: latest },
      ];
      return HttpResponse.json<DevSiteResponseBody["listAgentJobs"][200]>({ problem: state.problem ?? null, targets, jobs: state.jobs });
    }),
    http.post(url, async ({ request }) => {
      const body = (await request.json()) as DevSiteRequestBody["createAgentJob"];
      created.push(body);
      return HttpResponse.json({ job: fakeAgentJob({ id: `${body.target}-1`, target: body.target }) });
    }),
    http.get(`${url}/:id`, ({ params, request }) => {
      const after = Number(new URL(request.url).searchParams.get("after"));
      const events = (state.events ?? []).filter((event) => event.n > after);
      return HttpResponse.json<DevSiteResponseBody["getAgentJob"][200]>({ job: find(params.id), events });
    }),
    http.post(`${url}/:id/messages`, async ({ params, request }) => {
      sent.push(((await request.json()) as { message: string }).message);
      return HttpResponse.json({ job: find(params.id) });
    }),
    http.post(`${url}/:id/saflib`, ({ params }) => {
      updated.push(String(params.id));
      return HttpResponse.json({ job: find(params.id) });
    }),
  ];
  return { handlers, created, sent, updated };
}
