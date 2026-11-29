import path from "node:path";
import {
  defineWorkflow,
  step,
  runCopyStep,
  runUpdateStep,
  runPromptStep,
  runCommandStep,
  makeLineReplace,
  getPackageName,
  type CopyStepInput,
  type UpdateStepInput,
  type PromptStepInput,
  type CommandStepInput,
} from "@saflib/new-workflows";
import { packageStubRoot } from "@saflib/templates";

const sourceDir = path.join(packageStubRoot, "workflows");

interface AddWorkflowInput {
  /** `namespace/target-name`, e.g. "vue/add-view". */
  name: string;
  /** What the new workflow should do. Passed to the agent implementing it. */
  prompt?: string;
}

interface AddWorkflowContext {
  cwd: string;
  /** The full id, e.g. "vue/add-view". */
  workflowId: string;
  workflowNamespace: string;
  targetName: string;
  packageName: string;
  prompt?: string;
}

/**
 * Adds a workflow to the `*-workflows` package it's run from: the workflow
 * file, its test, and an entry in the package's `index.ts` default export,
 * which is what the shared registry (`@saflib/new-workflows-cli/registry`)
 * reads.
 */
export const AddWorkflowDefinition = defineWorkflow<AddWorkflowInput, AddWorkflowContext>({
  id: "workflows/add-workflow",

  description:
    "Create a new workflow in this *-workflows package and register it. Run from the package.",

  inputSchema: {
    type: "object",
    properties: {
      name: {
        type: "string",
        description: "The new workflow's id, namespace/target-name (e.g. 'vue/add-view')",
      },
      prompt: {
        type: "string",
        description: "What the new workflow should do. Passed to the agent implementing it.",
      },
    },
    required: ["name"],
  },

  context: ({ input, cwd }) => {
    const parts = input.name.split("/");
    if (parts.length !== 2 || !parts[0] || !parts[1]) {
      throw new Error(`Workflow name must be namespace/target-name, got "${input.name}"`);
    }
    const [workflowNamespace, targetName] = parts;
    return {
      cwd,
      workflowId: input.name,
      workflowNamespace,
      targetName,
      packageName: getPackageName(cwd),
      prompt: input.prompt,
    };
  },

  steps: [
    step<CopyStepInput, AddWorkflowContext>("copy", runCopyStep, ({ context }) => ({
      templateFiles: {
        workflow: path.join(sourceDir, "__target-name__.ts"),
        test: path.join(sourceDir, "__target-name__.test.ts"),
        index: path.join(sourceDir, "index.ts"),
      },
      name: context.targetName,
      targetDir: context.cwd,
      lineReplace: makeLineReplace(context),
    })),

    step<UpdateStepInput, AddWorkflowContext>("update", runUpdateStep, ({ context }) => ({
      fileId: "workflow",
      prompt: `${context.prompt ? `Task: ${context.prompt}\n\n` : ""}Implement **${context.targetName}.ts**, resolving its TODOs. Look at the other workflows in this package and in saflib's other *-workflows packages for the step types (copy, update, prompt, command, cd, transform-file, call-workflow) and how they're used.`,
    })),

    step<UpdateStepInput, AddWorkflowContext>("update", runUpdateStep, ({ context }) => ({
      fileId: "test",
      prompt: `Update **${context.targetName}.test.ts** for what the workflow now does, resolving its TODOs.`,
    })),

    step<PromptStepInput, AddWorkflowContext>("prompt", runPromptStep, ({ context }) => ({
      prompt: `Make sure ${context.packageName}'s default export is in saflib's shared registry, \`new-workflows/cli/registry.ts\` (and a dependency of \`@saflib/new-workflows-cli\`). If it's already there, there's nothing to do.`,
    })),

    step<CommandStepInput, AddWorkflowContext>("command", runCommandStep, () => ({
      command: "npm",
      args: ["run", "typecheck"],
    })),

    step<CommandStepInput, AddWorkflowContext>("command", runCommandStep, () => ({
      command: "npm",
      args: ["run", "test"],
    })),
  ],
});

export default AddWorkflowDefinition;
