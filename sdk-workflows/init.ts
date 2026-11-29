import path from "node:path";
import {
  defineWorkflow,
  step,
  runCopyStep,
  runCdStep,
  runCommandStep,
  resolveOffshootInitContext,
  makeOffshootLineReplace,
  type CopyStepInput,
  type CdStepInput,
  type CommandStepInput,
  type OffshootInitContext,
} from "@saflib/new-workflows";
import { offshootStubRoot } from "@saflib/templates";

const offshootSdkRoot = path.join(offshootStubRoot, "sdk");

interface SdkInitInput {
  /** Kebab-case offshoot name (e.g. "dossier"). */
  name: string;
}

/**
 * Scaffolds `{product}/{name}/sdk` from the golden offshoot stub. SPAs
 * depend on it directly; the product sdk never re-exports it. Run from the
 * product root.
 */
export const SdkInitWorkflowDefinition = defineWorkflow<
  SdkInitInput,
  OffshootInitContext
>({
  id: "sdk/init",

  description: "Scaffold an offshoot SDK package",

  inputSchema: {
    type: "object",
    properties: {
      name: {
        type: "string",
        description:
          "Kebab-case offshoot name (e.g. 'dossier'). Creates {product}/{name}/sdk. SPAs depend on it directly; the product sdk never re-exports it.",
      },
    },
    required: ["name"],
  },

  context: ({ input, cwd }) =>
    resolveOffshootInitContext({ cwd, offshootName: input.name, layer: "sdk" }),

  steps: [
    step<CopyStepInput, OffshootInitContext>(
      "copy",
      runCopyStep,
      ({ context }) => ({
        name: context.offshootName,
        targetDir: context.targetDir,
        templateFiles: { offshootSdk: offshootSdkRoot },
        lineReplace: makeOffshootLineReplace(context),
      }),
    ),

    step<CdStepInput, OffshootInitContext>("cd", runCdStep, ({ context }) => ({
      path: context.targetDir,
    })),

    step<CommandStepInput, OffshootInitContext>(
      "command",
      runCommandStep,
      () => ({
        command: "npm",
        args: ["install"],
      }),
    ),

    step<CommandStepInput, OffshootInitContext>(
      "command",
      runCommandStep,
      () => ({
        command: "npm",
        args: ["run", "typecheck"],
      }),
    ),
  ],
});

export default SdkInitWorkflowDefinition;
