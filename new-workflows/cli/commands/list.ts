import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describeWorkflowSteps, type WorkflowDefinition } from "@saflib/new-workflows";
import type { CliContext, WorkflowPackage } from "../types.ts";

/** The `name` of the nearest package.json at or above `cwd`, if any. */
function findPackageName(cwd: string): string | undefined {
  let dir = cwd;
  while (true) {
    const pkgPath = path.join(dir, "package.json");
    if (existsSync(pkgPath)) {
      return (JSON.parse(readFileSync(pkgPath, "utf-8")) as { name?: string }).name;
    }
    const parent = path.dirname(dir);
    if (parent === dir) return undefined;
    dir = parent;
  }
}

/**
 * The workflows `packageName` owns: those of the package itself, or of its
 * `-workflows` twin (`@saflib/vue` owns `@saflib/vue-workflows`'s).
 */
export function workflowsForPackage(
  packages: WorkflowPackage[],
  packageName: string,
): WorkflowDefinition<any, any>[] {
  return packages
    .filter(
      (entry) =>
        entry.packageName === packageName || entry.packageName === `${packageName}-workflows`,
    )
    .flatMap((entry) => entry.workflows);
}

/** One workflow as `list --json` prints it: what docs generation reads. */
export interface WorkflowListing {
  id: string;
  description: string;
  inputSchema?: WorkflowDefinition["inputSchema"];
  /** Each step's kind, with a best-effort label (see `describeWorkflowSteps`). */
  steps: { kind: string; label?: string }[];
}

function toListing(workflow: WorkflowDefinition<any, any>): WorkflowListing {
  return {
    id: workflow.id,
    description: workflow.description,
    inputSchema: workflow.inputSchema,
    steps: describeWorkflowSteps(workflow).map(({ kind, label }) => ({ kind, label })),
  };
}

/**
 * Lists the workflows the current package owns, or every workflow (with
 * `--all`, or when the package owns none). `--json` prints only the
 * package's own (none, rather than every workflow, when it owns none).
 */
export function addListCommand(ctx: CliContext): void {
  ctx.program
    .command("list")
    .option("-d, --details", "Show each workflow's input schema")
    .option("-a, --all", "List every workflow, not just the current package's")
    .option("--json", "Print JSON: the package's own workflows (or every one with --all), with steps")
    .description(
      "List the workflows the current package owns, or every workflow (with --all, or when it owns none).",
    )
    .action((options: { details?: boolean; all?: boolean; json?: boolean }) => {
      let workflows = ctx.registry;
      const packageName = findPackageName(process.cwd());
      if (options.json) {
        if (!options.all) {
          workflows = ctx.packages && packageName ? workflowsForPackage(ctx.packages, packageName) : [];
        }
        console.log(JSON.stringify(workflows.map(toListing), null, 2));
        return;
      }
      if (!options.all && ctx.packages && packageName) {
        const own = workflowsForPackage(ctx.packages, packageName);
        if (own.length > 0) {
          workflows = own;
          console.log(`${packageName}'s workflows (--all for every workflow):\n`);
        } else {
          console.log(
            `${packageName} owns no workflows; every workflow (kick one off from the package it changes):\n`,
          );
        }
      }
      const sorted = [...workflows].sort((a, b) => a.id.localeCompare(b.id));
      const longestId = sorted.reduce((max, w) => Math.max(max, w.id.length), 0);
      for (const workflow of sorted) {
        const id = workflow.id.padEnd(longestId, " ");
        console.log(`${id}  ${workflow.description}`);
        if (options.details && workflow.inputSchema) {
          for (const [name, prop] of Object.entries(workflow.inputSchema.properties)) {
            const required = workflow.inputSchema.required?.includes(name) ? " (required)" : "";
            console.log(
              `  --${name} (${prop.type})${required}${prop.description ? `: ${prop.description}` : ""}`,
            );
          }
        }
      }
    });
}
