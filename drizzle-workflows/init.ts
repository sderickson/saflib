import path from "node:path";
import {
  defineWorkflow,
  step,
  runCopyStep,
  runCdStep,
  runCommandStep,
  runTransformFileStep,
  resolveOffshootInitContext,
  makeOffshootLineReplace,
  parentLayerPackageJsonPath,
  type CopyStepInput,
  type CdStepInput,
  type CommandStepInput,
  type TransformFileStepInput,
  type OffshootInitContext,
} from "@saflib/new-workflows";
import { offshootStubRoot, templatesProductRoot } from "@saflib/templates";

const offshootDbRoot = path.join(offshootStubRoot, "db");
const parentSchemaLive = path.join(
  templatesProductRoot,
  "service/db/schema.ts",
);

interface DrizzleInitInput {
  /** Kebab-case offshoot name (e.g. "dossier"). */
  name: string;
}

/**
 * Scaffolds `{product}/{name}/db` from the golden offshoot stub and weaves
 * its schemas into the parent db package (`service/db`): re-exported from
 * the parent's `schema.ts` and added to its dependencies. Run from the
 * product root.
 */
export const DrizzleInitWorkflowDefinition = defineWorkflow<
  DrizzleInitInput,
  OffshootInitContext
>({
  id: "drizzle/init",

  description:
    "Scaffold an offshoot db package and weave its schemas into the parent db (no second monolith)",

  inputSchema: {
    type: "object",
    properties: {
      name: {
        type: "string",
        description:
          "Kebab-case offshoot name (e.g. 'dossier'). Creates {product}/{name}/db and weaves into the parent db package.",
      },
    },
    required: ["name"],
  },

  context: ({ input, cwd }) =>
    resolveOffshootInitContext({ cwd, offshootName: input.name, layer: "db" }),

  steps: [
    step<CopyStepInput, OffshootInitContext>(
      "copy",
      runCopyStep,
      ({ context }) => ({
        name: context.offshootName,
        targetDir: context.targetDir,
        templateFiles: { offshootDb: offshootDbRoot },
        lineReplace: makeOffshootLineReplace(context),
      }),
    ),

    step<CopyStepInput, OffshootInitContext>(
      "copy",
      runCopyStep,
      ({ context }) => ({
        name: context.offshootName,
        targetDir: context.parentDir,
        templateFiles: { parentSchema: parentSchemaLive },
        lineReplace: makeOffshootLineReplace(context),
        skipUnlessPathExists: parentLayerPackageJsonPath(context.parentDir),
      }),
    ),

    step<TransformFileStepInput, OffshootInitContext>(
      "transform-file",
      runTransformFileStep,
      ({ context }) => ({
        filePath: parentLayerPackageJsonPath(context.parentDir),
        description: `Add ${context.offshootPackageName} dependency to parent db`,
        skipIfMissing: true,
        transform: (content: string) => {
          const pkg = JSON.parse(content);
          pkg.dependencies = pkg.dependencies ?? {};
          pkg.dependencies[context.offshootPackageName] = "*";
          return JSON.stringify(pkg, null, 2) + "\n";
        },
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

export default DrizzleInitWorkflowDefinition;
