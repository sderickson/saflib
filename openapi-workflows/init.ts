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

const offshootSpecRoot = path.join(offshootStubRoot, "spec");
const offshootTestRoot = path.join(offshootStubRoot, "test");

interface OpenapiInitInput {
  /** Kebab-case offshoot name (e.g. "dossier"). */
  name: string;
}

/**
 * Scaffolds `{product}/{name}/spec` and its sibling `{product}/{name}/test`
 * factories package from the golden offshoot stubs, then generates the
 * spec. Run from the product root.
 */
export const OpenapiInitWorkflowDefinition = defineWorkflow<
  OpenapiInitInput,
  OffshootInitContext
>({
  id: "openapi/init",

  description:
    "Scaffold an offshoot OpenAPI package and its sibling test factories package",

  inputSchema: {
    type: "object",
    properties: {
      name: {
        type: "string",
        description:
          "Kebab-case offshoot name (e.g. 'dossier'). Creates {product}/{name}/spec (and {name}/test). The offshoot spec stands alone; it may reference the product spec's schemas, never the reverse.",
      },
    },
    required: ["name"],
  },

  context: ({ input, cwd }) =>
    resolveOffshootInitContext({
      cwd,
      offshootName: input.name,
      layer: "spec",
    }),

  steps: [
    step<CopyStepInput, OffshootInitContext>(
      "copy",
      runCopyStep,
      ({ context }) => ({
        name: context.offshootName,
        targetDir: context.targetDir,
        templateFiles: { offshootSpec: offshootSpecRoot },
        lineReplace: makeOffshootLineReplace(context),
      }),
    ),

    step<CopyStepInput, OffshootInitContext>(
      "copy",
      runCopyStep,
      ({ context }) => ({
        name: context.offshootName,
        targetDir: path.join(context.productRoot, context.offshootName, "test"),
        templateFiles: { offshootTest: offshootTestRoot },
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
      () => ({ command: "npm", args: ["run", "generate"] }),
      { expectedFiles: ["dist/**"] },
    ),
  ],
});

export default OpenapiInitWorkflowDefinition;
