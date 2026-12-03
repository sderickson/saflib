import { createHandler } from "@saflib/express";
import createError from "http-errors";
import type {
  WorkflowsRequestBody,
  WorkflowsResponseBody,
} from "@saflib/workflows-spec";
import { createRun, loadWorkflowDefinition } from "@saflib/workflows";
import { getByIdWorkflowRun } from "@saflib/workflows-db";
import { workflowsHttpStorage } from "../../context.ts";
import { mapRunToWire } from "../../lib/map-run.ts";

export const createWorkflowRunHandler = createHandler(async (req, res) => {
  const ctx = workflowsHttpStorage.getStore()!;
  const id = req.params.id as string;
  const body = req.body as WorkflowsRequestBody["createWorkflowRun"];

  // `id` is either a registered workflow's id, or a plan file's `path`
  // (from GET /plans) — same dual lookup the CLI's `kickoff` supports,
  // MINUS the `.ts`/`./` code-file form: that branch dynamic-`import()`s
  // whatever path it's given, fine for a trusted local CLI invocation but
  // not something an HTTP endpoint should do with a client-supplied path.
  if (!ctx.registry.some((w) => w.id === id) && !/\.(ya?ml|json)$/.test(id)) {
    throw createError(404, `Workflow "${id}" not found`);
  }
  let definition;
  try {
    definition = await loadWorkflowDefinition(id, ctx.registry, { cwd: ctx.defaultCwd });
  } catch (loadError) {
    throw createError(
      404,
      loadError instanceof Error ? loadError.message : `Workflow "${id}" not found`,
    );
  }

  const runId = await createRun(ctx.dbKey, definition, {
    input: body.input,
    cwd: body.cwd ?? ctx.defaultCwd,
    mode: body.mode ?? "print",
    agentConfig: body.agentConfig,
    skipTodos: body.skipTodos,
  });

  // Just-created row; not-found here would be an engine bug, not a client error.
  const { result: run, error } = await getByIdWorkflowRun(ctx.dbKey, { id: runId });
  if (error) throw error;

  const response: WorkflowsResponseBody["createWorkflowRun"][201] = {
    // Never advancing, and never cancelled — this run was just created,
    // nothing has called advance on it yet.
    run: mapRunToWire(run, false, false),
  };
  res.status(201).json(response);
});
