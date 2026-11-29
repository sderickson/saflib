import { addNewLinesToString } from "../../strings.ts";
import { getCurrentPackage } from "../../workspace.ts";
import { getPackageName } from "./shared/utils.ts";
import type { WorkflowCommandOptions } from "./shared/types.ts";
import type { WorkflowArgument } from "../../core/types.ts";

interface ListedWorkflow {
  id: string;
  description: string;
  input: WorkflowArgument[];
}

/** One line per workflow (id and description), or with `details` its arguments too. */
export function formatWorkflowList(workflows: ListedWorkflow[], options: { details?: boolean } = {}): string {
  const sorted = [...workflows].sort((a, b) => a.id.localeCompare(b.id));
  const longestId = sorted.reduce((max, w) => Math.max(max, w.id.length), 0);
  return sorted
    .map((w) => {
      const id = w.id.padEnd(longestId, " ");
      const description = w.description.replace(/\s+/g, " ").trim();
      if (options.details) {
        const args = w.input
          .map((i) => `  - (${i.type === "flag" ? "flag" : "string"}) ${i.name}${i.description ? `: ${i.description}` : ""}`)
          .join("\n");
        return `${id}\n  ${description}\n  Args:\n${args}\n`;
      }
      return `${id}  ${description}`;
    })
    .join("\n");
}

export const addListCommand = (commandOptions: WorkflowCommandOptions) => {
  commandOptions.program
    .command("list")
    .option("-a, --all", "List all workflows")
    .option("-d, --details", "List details of each workflow")
    .option("-p, --package-only", "Only the workflows the current package defines (nothing if none); for tools")
    .option("--ids", "Just the ids, one per line (for scripts)")
    .description(
      addNewLinesToString(
        "List the workflows the current package defines, or every workflow (with --all, or when the package defines none).",
      ),
    )
    .action(async (options: { all?: boolean; details?: boolean; packageOnly?: boolean; ids?: boolean }) => {
      const currentPackage = getCurrentPackage();
      const here = commandOptions.workflows.filter((workflow) => getPackageName(workflow.sourceUrl) === currentPackage);
      const print = (list: typeof here) => {
        if (!list.length) return;
        console.log(options.ids ? list.map((w) => w.id).sort().join("\n") : formatWorkflowList(list, options));
      };
      if (options.packageOnly) return print(here);
      if (options.ids) return print(options.all || here.length === 0 ? commandOptions.workflows : here);
      if (!options.all && here.length === 0) {
        console.log(
          `${currentPackage ? `${currentPackage} defines no workflows; ` : ""}every workflow (kick one off from the package it changes):\n`,
        );
      }
      const workflows = options.all || here.length === 0 ? commandOptions.workflows : here;
      console.log(formatWorkflowList(workflows, options));
    });
};
