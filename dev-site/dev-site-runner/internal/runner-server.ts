import { timingSafeEqual } from "node:crypto";
import http from "node:http";
import { deleteLandedBranch } from "./delete-branch.ts";
import type { Deployments } from "./deployments.ts";
import type { Landings } from "./landings.ts";
import { RunnerError, type JobTarget, type Runner } from "./runner.ts";

const MAX_BODY = 200_000;

/** What the runner does, by what it does it to. */
interface Services {
  runner: Runner;
  landings: Landings;
  deployments: Deployments;
  /** The repositories it may be asked about. */
  repos: Pick<JobTarget, "id" | "repo">[];
}

/**
 * The runner's API, for the dev site's server only: it needs the secret
 * `saf-dev-site up` made, as a bearer token. These are all the things it can
 * be asked to do; none takes a command or a path.
 */
export function createRunnerServer(services: Services, secret: string): http.Server {
  const expected = Buffer.from(`Bearer ${secret}`);
  return http.createServer((req, res) => {
    const send = (status: number, body: unknown) =>
      res.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(body));
    const given = Buffer.from(req.headers.authorization ?? "");
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
      send(401, { message: "Not allowed." });
      return;
    }
    route(services, req).then(
      (body) => send(200, body),
      (error: unknown) => {
        if (error instanceof RunnerError) return send(error.status, { message: error.message });
        console.error(error);
        send(500, { message: "The runner failed; see its log." });
      },
    );
  });
}

async function route({ runner, landings, deployments, repos }: Services, req: http.IncomingMessage): Promise<unknown> {
  const url = new URL(req.url ?? "/", "http://runner");
  const [, root, id, action] = url.pathname.split("/");
  const is = (method: string, wanted?: string) => req.method === method && action === wanted;
  if (root === "landings" && !id) {
    if (req.method === "GET") return { landings: landings.list() };
    if (req.method === "POST") {
      const body = await readBody(req);
      const target = text(body, "target");
      if (deployments.isRunning(target)) throw new RunnerError(409, `${target} is being deployed. Wait for it to finish.`);
      return { landing: landings.start(target, text(body, "branch"), text(body, "commit")) };
    }
  }
  if (root === "landings" && id === "confirm" && req.method === "POST") {
    const body = await readBody(req);
    const action = text(body, "action");
    if (action !== "push" && action !== "merge") throw new RunnerError(400, '"action" is "push" or "merge".');
    return { landing: landings.confirm(text(body, "target"), text(body, "branch"), { action, commit: text(body, "commit") }) };
  }
  if (root === "landings" && id === "cancel" && req.method === "POST") {
    const body = await readBody(req);
    return { landing: landings.cancel(text(body, "target"), text(body, "branch")) };
  }
  if (root === "deployments") {
    if (!id && req.method === "GET") return { deployments: deployments.list() };
    if (req.method === "POST") {
      const body = await readBody(req);
      const target = text(body, "target");
      if (id === "confirm") {
        const action = text(body, "action");
        if (action !== "compare" && action !== "deploy") throw new RunnerError(400, '"action" is "compare" or "deploy".');
        return { deployment: deployments.confirm(target, action, text(body, "commit")) };
      }
      if (id === "cancel") return { deployment: deployments.cancel(target) };
      const landing = landings.list().find((other) => other.target === target && other.status === "running");
      if (landing) throw new RunnerError(409, `${landing.branch} is being landed. Wait for it to finish.`);
      if (!id) return { deployment: deployments.start(target, typeof body.branch === "string" ? { branch: body.branch, commit: text(body, "commit") } : null) };
    }
  }
  if (root === "branches" && id === "delete" && req.method === "POST") {
    const body = await readBody(req);
    const target = text(body, "target");
    await deleteLandedBranch(repos, { target, branch: text(body, "branch"), head: text(body, "head") });
    return {};
  }
  if (root !== "jobs") throw new RunnerError(404, "No such route.");
  if (!id) {
    if (req.method === "GET") return { targets: runner.listTargets(), jobs: runner.list(), deleted: runner.listDeleted() };
    if (req.method === "POST") {
      const body = await readBody(req);
      return { job: await runner.create({ target: text(body, "target"), message: text(body, "message"), model: text(body, "model"), proposal: proposalOf(body.proposal), base: body.base === "current" ? "current" : "main", stack: typeof body.stack === "string" ? body.stack : null }) };
    }
  } else {
    if (is("GET")) {
      const job = runner.get(id);
      return { job, events: await runner.events(id, Number(url.searchParams.get("after")) || 0), run_log: runner.runLog(id) };
    }
    if (is("POST", "messages")) return { job: await runner.send(id, text(await readBody(req), "message")) };
    if (is("POST", "stop")) return { job: (await runner.stop(id), runner.get(id)) };
    if (is("POST", "run")) return { job: await runner.run(id, text(await readBody(req), "stack")) };
    if (is("DELETE", "run")) return { job: await runner.stopRun(id) };
    if (is("DELETE")) {
      const by = url.searchParams.get("by") === "cli" ? "the command line" : "the dev site";
      return await runner.delete(id, { force: url.searchParams.get("force") === "true", by }).then(() => ({}));
    }
    if (is("POST", "restore")) return { job: await runner.restore(id) };
  }
  throw new RunnerError(404, "No such route.");
}

function proposalOf(value: unknown): { job: string; id: string } | null {
  if (typeof value !== "object" || value === null) return null;
  const given = value as Record<string, unknown>;
  return { job: text(given, "job"), id: text(given, "id") };
}

async function readBody(req: http.IncomingMessage): Promise<Record<string, unknown>> {
  let body = "";
  for await (const chunk of req.setEncoding("utf8")) {
    body += chunk;
    if (body.length > MAX_BODY) throw new RunnerError(413, "Too long.");
  }
  try {
    return JSON.parse(body) ?? {};
  } catch {
    throw new RunnerError(400, "Expected JSON.");
  }
}

function text(body: Record<string, unknown>, field: string): string {
  const value = body[field];
  if (typeof value !== "string" || !value.trim()) throw new RunnerError(400, `"${field}" is required.`);
  return value;
}
