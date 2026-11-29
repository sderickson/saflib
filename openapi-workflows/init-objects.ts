import path from "node:path";
import {
  defineWorkflow,
  step,
  makeLineReplace,
  runCopyStep,
  runUpdateStep,
  runCommandStep,
  runCdStep,
  type CopyStepInput,
  type UpdateStepInput,
  type CommandStepInput,
  type CdStepInput,
} from "@saflib/new-workflows";
import { objectsStubRoot } from "@saflib/templates";

interface InitObjectsInput {
  name: string;
  path: string;
  /** Which shapes it holds, e.g. "backup run stats the ops DB stores and the ops API returns". */
  prompt?: string;
}

interface InitObjectsContext {
  packageName: string;
  objectsName: string;
  path: string;
  targetDir: string;
  rootDir: string;
  prompt?: string;
}

/**
 * An objects package: OpenAPI schemas (no paths) for shapes more than one
 * layer needs. Nothing below HTTP imports a spec, so a shape the database
 * stores and the API returns is defined here once: the DB types its JSON
 * columns with the generated types, and API specs alias the schemas with
 * `pkg:` refs.
 */
export const InitObjectsWorkflowDefinition = defineWorkflow<InitObjectsInput, InitObjectsContext>({
  id: "openapi/init-objects",

  description:
    "Create an objects package: shared OpenAPI schemas (no paths) with generated types, for shapes the DB stores and the API returns.",

  inputSchema: {
    type: "object",
    properties: {
      name: { type: "string", description: "Package name, including scope (e.g. @your-org/ops-objects)" },
      path: {
        type: "string",
        description: "Relative path from the monorepo root for the package directory (e.g. my-product/service/objects or saflib/ops/ops-objects)",
      },
      prompt: { type: "string", description: "Which shapes it holds and who shares them." },
    },
    required: ["name", "path"],
  },

  context: ({ input, cwd }) => ({
    packageName: input.name,
    objectsName: path.basename(input.path),
    path: input.path,
    targetDir: path.join(cwd, input.path),
    rootDir: cwd,
    prompt: input.prompt,
  }),

  steps: [
    step<CopyStepInput, InitObjectsContext>("copy", runCopyStep, ({ context }) => {
      const replace = makeLineReplace(context);
      return {
        templateFiles: {
          packageJson: path.join(objectsStubRoot, "package.json"),
          openapi: path.join(objectsStubRoot, "openapi.yaml"),
          exampleSchema: path.join(objectsStubRoot, "schemas", "example.yaml"),
          tsconfig: path.join(objectsStubRoot, "tsconfig.json"),
          overview: path.join(objectsStubRoot, "docs", "01-overview.md"),
        },
        name: context.objectsName,
        targetDir: context.targetDir,
        lineReplace: (line: string) => replace(line.replace("template-objects", context.packageName)),
      };
    }),

    step<UpdateStepInput, InitObjectsContext>("update", runUpdateStep, ({ context }) => ({
      fileId: "openapi",
      prompt: `${context.prompt ? `Task: ${context.prompt}\n\n` : ""}Replace the example schema in ${path.join(context.path, "schemas")} with the package's real ones (one file per schema, each with a description), list each in openapi.yaml, and fill in the "description" in package.json.

Then use them: the DB package types a JSON column with \`text("x", { mode: "json" }).$type<Name>()\`, importing \`${context.packageName}/schemas/<Name>\`; an API spec aliases a schema with \`$ref: "pkg:${context.packageName}/schemas/<file>.yaml"\`. Add ${context.packageName} to those packages' dependencies.

Make sure ${context.path} is covered by the root package.json "workspaces".`,
    })),

    step<CdStepInput, InitObjectsContext>("cd", runCdStep, ({ context }) => ({ path: context.targetDir })),
    step<CommandStepInput, InitObjectsContext>("command", runCommandStep, () => ({ command: "npm", args: ["install"] })),
    step<CommandStepInput, InitObjectsContext>("command", runCommandStep, () => ({ command: "npm", args: ["run", "generate"] })),
    step<CdStepInput, InitObjectsContext>("cd", runCdStep, ({ context }) => ({ path: context.rootDir })),
    step<CommandStepInput, InitObjectsContext>("command", runCommandStep, () => ({
      command: "npm",
      args: ["exec", "saf-imports", "tsconfig", "generate", "--", "--write"],
    })),
    step<CdStepInput, InitObjectsContext>("cd", runCdStep, ({ context }) => ({ path: context.targetDir })),
    step<CommandStepInput, InitObjectsContext>("command", runCommandStep, () => ({ command: "npm", args: ["run", "typecheck"] })),
  ],
});

export default InitObjectsWorkflowDefinition;
