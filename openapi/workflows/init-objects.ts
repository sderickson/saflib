import {
  CopyStepMachine,
  UpdateStepMachine,
  CommandStepMachine,
  CdStepMachine,
  defineWorkflow,
  step,
  makeLineReplace,
} from "@saflib/workflows";
import path from "node:path";
import { objectsStubRoot } from "@saflib/templates";

const input = [
  {
    name: "name",
    description: "Package name, including scope (e.g. @your-org/ops-objects)",
    exampleValue: "@example-org/billing-objects",
  },
  {
    name: "path",
    description:
      "Relative path from the monorepo root for the package directory (e.g. my-product/service/objects or saflib/ops/ops-objects)",
    exampleValue: "my-product/service/objects",
  },
] as const;

interface InitObjectsContext {
  packageName: string;
  objectsName: string;
  path: string;
  targetDir: string;
  rootDir: string;
}

/**
 * An objects package: OpenAPI schemas (no paths) for shapes more than one
 * layer needs. Mirrors `openapi-workflows/init-objects.ts` (the rewrite's engine).
 */
export const InitObjectsWorkflowDefinition = defineWorkflow<typeof input, InitObjectsContext>({
  id: "openapi/init-objects",

  description:
    "Create an objects package: shared OpenAPI schemas (no paths) with generated types, for shapes the DB stores and the API returns.",

  input,

  sourceUrl: import.meta.url,

  context: ({ input }) => ({
    packageName: input.name,
    objectsName: path.basename(input.path),
    path: input.path,
    targetDir: path.join(input.cwd, input.path),
    rootDir: input.cwd,
  }),

  templateFiles: {
    packageJson: path.join(objectsStubRoot, "package.json"),
    openapi: path.join(objectsStubRoot, "openapi.yaml"),
    exampleSchema: path.join(objectsStubRoot, "schemas", "example.yaml"),
    tsconfig: path.join(objectsStubRoot, "tsconfig.json"),
    overview: path.join(objectsStubRoot, "docs", "01-overview.md"),
  },

  docFiles: {},

  steps: [
    step(CopyStepMachine, ({ context }) => {
      const replace = makeLineReplace(context);
      return {
        name: context.objectsName,
        targetDir: context.targetDir,
        lineReplace: (line: string) => replace(line.replace("template-objects", context.packageName)),
      };
    }),

    step(UpdateStepMachine, ({ context }) => ({
      fileId: "openapi",
      promptMessage: `Replace the example schema in ${path.join(context.path, "schemas")} with the package's real ones (one file per schema, each with a description), list each in openapi.yaml, and fill in the "description" in package.json.

Then use them: the DB package types a JSON column with \`text("x", { mode: "json" }).$type<Name>()\`, importing \`${context.packageName}/schemas/<Name>\`; an API spec aliases a schema with \`$ref: "pkg:${context.packageName}/schemas/<file>.yaml"\`. Add ${context.packageName} to those packages' dependencies.

Make sure ${context.path} is covered by the root package.json "workspaces".`,
    })),

    step(CdStepMachine, ({ context }) => ({ path: context.targetDir })),
    step(CommandStepMachine, () => ({ command: "npm", args: ["install"] })),
    step(CommandStepMachine, () => ({ command: "npm", args: ["run", "generate"] })),
    step(CdStepMachine, ({ context }) => ({ path: context.rootDir })),
    step(CommandStepMachine, () => ({
      command: "npm",
      args: ["exec", "saf-imports", "tsconfig", "generate", "--", "--write"],
    })),
    step(CdStepMachine, ({ context }) => ({ path: context.targetDir })),
    step(CommandStepMachine, () => ({ command: "npm", args: ["run", "typecheck"] })),
  ],
});

export default InitObjectsWorkflowDefinition;
