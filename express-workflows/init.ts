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

const offshootHttpRoot = path.join(offshootStubRoot, "http");
/**
 * Live composition-root file (offshoot import/mount areas only). Offshoot
 * routers mount in `service/monolith`, never in the product's http package.
 */
const compositionHttpLive = path.join(
  templatesProductRoot,
  "service/monolith/http.ts",
);

/** The product's composition root, which mounts every feature router. */
function compositionDir(context: OffshootInitContext): string {
  return path.join(context.productRoot, "service", "monolith");
}

interface ExpressInitInput {
  /** Kebab-case offshoot name (e.g. "dossier"). */
  name: string;
}

/**
 * Scaffolds `{product}/{name}/http` from the golden offshoot stub and mounts
 * its barrel router in the composition root (`service/monolith/http.ts`),
 * adding it to the monolith's dependencies. Run from the product root.
 */
export const ExpressInitWorkflowDefinition = defineWorkflow<
  ExpressInitInput,
  OffshootInitContext
>({
  id: "express/init",

  description:
    "Scaffold an offshoot Express http package and mount its barrel router in the composition root",

  inputSchema: {
    type: "object",
    properties: {
      name: {
        type: "string",
        description:
          "Kebab-case offshoot name (e.g. 'dossier'). Creates {product}/{name}/http and mounts its router in the composition root (service/monolith).",
      },
    },
    required: ["name"],
  },

  context: ({ input, cwd }) =>
    resolveOffshootInitContext({
      cwd,
      offshootName: input.name,
      layer: "http",
    }),

  steps: [
    step<CopyStepInput, OffshootInitContext>(
      "copy",
      runCopyStep,
      ({ context }) => ({
        name: context.offshootName,
        targetDir: context.targetDir,
        templateFiles: { offshootHttp: offshootHttpRoot },
        lineReplace: makeOffshootLineReplace(context),
        // Handler expansion stubs live under service/http; grow with add-handler.
        skipSourceGlobs: ["**/handlers/__group-name__/**"],
      }),
    ),

    step<CopyStepInput, OffshootInitContext>(
      "copy",
      runCopyStep,
      ({ context }) => ({
        name: context.offshootName,
        targetDir: compositionDir(context),
        templateFiles: { compositionHttp: compositionHttpLive },
        lineReplace: makeOffshootLineReplace(context),
        skipUnlessPathExists: parentLayerPackageJsonPath(
          compositionDir(context),
        ),
      }),
    ),

    step<TransformFileStepInput, OffshootInitContext>(
      "transform-file",
      runTransformFileStep,
      ({ context }) => ({
        filePath: parentLayerPackageJsonPath(compositionDir(context)),
        description: `Add ${context.offshootPackageName} dependency to the composition root`,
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

export default ExpressInitWorkflowDefinition;
