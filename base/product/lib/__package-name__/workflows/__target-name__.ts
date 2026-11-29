import path from "node:path";
import {
  defineWorkflow,
  step,
  runCommandStep,
  type CommandStepInput,
} from "@saflib/new-workflows";

// TODO: replace with the workflow's actual input. "init" workflows usually
// take a "name" for the package they create; "add" workflows usually take a
// "path" to the main file they create.
interface __WorkflowNamespace____TargetName__Input {
  path: string;
  /** What the new __target-name__ should do. Passed to the agent filling it in. */
  prompt?: string;
}

// TODO: replace with the values the steps need. Keys are also template
// variables for copy steps: `targetName` fills `__target-name__`.
interface __WorkflowNamespace____TargetName__Context {
  cwd: string;
  targetPath: string;
  prompt?: string;
}

/**
 * TODO: say what this workflow creates and which package to run it from.
 */
export const __WorkflowNamespace____TargetName__WorkflowDefinition = defineWorkflow<
  __WorkflowNamespace____TargetName__Input,
  __WorkflowNamespace____TargetName__Context
>({
  id: "__workflow-namespace__/__target-name__",

  // TODO: say what it does in the imperative, like a commit message.
  description: "Create a new __target-name__",

  inputSchema: {
    type: "object",
    properties: {
      path: {
        type: "string",
        description: "Path of the new __target-name__ (e.g. './__workflow-namespace__/example.ts')",
      },
      prompt: {
        type: "string",
        description: "What the new __target-name__ should do. Passed to the agent filling it in.",
      },
    },
    required: ["path"],
  },

  context: ({ input, cwd }) => ({
    cwd,
    targetPath: path.resolve(cwd, input.path),
    prompt: input.prompt,
  }),

  // TODO: replace with the real steps. Usually: copy templates (runCopyStep),
  // have the agent fill them in (runUpdateStep), then typecheck and test.
  // Pass `{ expectedFiles }` to a step that changes files its copies didn't
  // write, or the run flags them.
  steps: [
    step<CommandStepInput, __WorkflowNamespace____TargetName__Context>(
      "command",
      runCommandStep,
      () => ({ command: "npm", args: ["run", "typecheck"] }),
    ),

    step<CommandStepInput, __WorkflowNamespace____TargetName__Context>(
      "command",
      runCommandStep,
      () => ({ command: "npm", args: ["run", "test"] }),
    ),
  ],
});

export default __WorkflowNamespace____TargetName__WorkflowDefinition;
