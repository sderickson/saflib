import { execSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import type { MonorepoContext } from "@saflib/monorepo/workspace";

export interface GenerateWorkflowDocsOptions {
  packageName: string;
  monorepoContext: MonorepoContext;
}

/** One workflow as `saf-workflow list --json` prints it. */
interface WorkflowListing {
  id: string;
  description: string;
  inputSchema?: {
    properties: Record<string, { type: string; description?: string }>;
    required?: string[];
  };
  steps: { kind: string; label?: string }[];
}

/**
 * Writes `docs/workflows/` for the workflows the package owns (its own, or
 * its `-workflows` twin's): one page per workflow and an index. Removes the
 * folder when the package owns none.
 */
export function generateWorkflowDocs(options: GenerateWorkflowDocsOptions) {
  const { packageName, monorepoContext } = options;
  const currentDir = monorepoContext.monorepoPackageDirectories[packageName];
  const workflowsDir = `${currentDir}/docs/workflows`;
  const output = execSync("npm exec saf-workflow -- list --json", {
    cwd: currentDir,
    stdio: ["ignore", "pipe", "inherit"],
  }).toString();
  const workflows = JSON.parse(output) as WorkflowListing[];
  if (existsSync(workflowsDir)) {
    rmSync(workflowsDir, { recursive: true });
  }
  if (workflows.length === 0) {
    return;
  }
  console.log("\nGenerating workflow docs...");
  mkdirSync(workflowsDir, { recursive: true });
  const pages = workflows.map((workflow) => {
    const basename = workflow.id.split("/").pop();
    writeFileSync(`${workflowsDir}/${basename}.md`, workflowDoc(workflow));
    return { id: workflow.id, path: `./${basename}.md` };
  });

  const indexDoc = `# Workflow Reference

\`${packageName}\` provides the following automated workflows for packages depending on it:

${pages.map(({ id, path }) => `- [${id}](${path})`).join("\n")}
`;

  writeFileSync(`${workflowsDir}/index.md`, indexDoc);
  console.log("Finished generating workflow docs at ./docs/workflows");
}

function workflowDoc(workflow: WorkflowListing): string {
  const properties = Object.entries(workflow.inputSchema?.properties ?? {});
  const required = new Set(workflow.inputSchema?.required ?? []);
  const args = properties
    .filter(([name]) => required.has(name))
    .map(([name]) => ` --${name}=<${name}>`)
    .join("");
  const inputs = properties
    .map(
      ([name, prop]) =>
        `- \`--${name}\`${required.has(name) ? " (required)" : ""}${prop.description ? `: ${prop.description}` : ""}`,
    )
    .join("\n");
  const steps = workflow.steps
    .map((step, i) => `${i + 1}. ${step.label ?? step.kind}`)
    .join("\n");

  return `# ${workflow.id}

${workflow.description}

## Usage

\`\`\`bash
npm exec saf-workflow -- kickoff ${workflow.id}${args}
\`\`\`

Run it from the package it changes, then \`npm exec saf-workflow next\` after each step until it's done.

## Inputs

${inputs || "None."}

## Steps

${steps}
`;
}
