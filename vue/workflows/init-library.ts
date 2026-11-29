import {
  CopyStepMachine,
  UpdateStepMachine,
  PromptStepMachine,
  CommandStepMachine,
  CdStepMachine,
  defineWorkflow,
  step,
  makeLineReplace,
} from "@saflib/workflows";
import path from "node:path";
import { vueLibraryStubRoot } from "@saflib/templates";

const input = [
  {
    name: "name",
    description: "Package name, including scope (e.g. @your-org/jobs-vue)",
    exampleValue: "@example-org/jobs-vue",
  },
  {
    name: "path",
    description:
      "Relative path from the monorepo root for the package directory (e.g. my-product/clients/jobs-vue or saflib/jobs/jobs-vue)",
    exampleValue: "my-product/clients/jobs-vue",
  },
] as const;

interface InitVueLibraryContext {
  packageName: string;
  /** Kebab-case directory name, e.g. `jobs-vue`; names the strings and icons exports. */
  vueLibraryName: string;
  path: string;
  targetDir: string;
  rootDir: string;
}

/**
 * A Vue library: pages and components other apps import, laid out the way SAF
 * libraries are (no barrel; public folders exported by glob; everything else
 * under `internal/`; its copy translatable through a strings aggregate).
 * Mirrors `vue-workflows/init-library.ts` (the rewrite's engine).
 */
export const InitVueLibraryWorkflowDefinition = defineWorkflow<typeof input, InitVueLibraryContext>({
  id: "vue/init-library",

  description:
    "Create a Vue library package (pages and components other apps import): glob exports, internal/, i18n and a strings aggregate, icons, an overview.",

  input,

  sourceUrl: import.meta.url,

  context: ({ input }) => ({
    packageName: input.name,
    vueLibraryName: path.basename(input.path),
    path: input.path,
    targetDir: path.join(input.cwd, input.path),
    rootDir: input.cwd,
  }),

  templateFiles: {
    packageJson: path.join(vueLibraryStubRoot, "package.json"),
    strings: path.join(vueLibraryStubRoot, "strings.ts"),
    i18n: path.join(vueLibraryStubRoot, "i18n.ts"),
    mdiIcons: path.join(vueLibraryStubRoot, "mdi-icons.ts"),
    testApp: path.join(vueLibraryStubRoot, "test-app.ts"),
    vitestConfig: path.join(vueLibraryStubRoot, "vitest.config.ts"),
    tsconfig: path.join(vueLibraryStubRoot, "tsconfig.json"),
    overview: path.join(vueLibraryStubRoot, "docs", "01-overview.md"),
  },

  docFiles: {},

  steps: [
    step(CopyStepMachine, ({ context }) => {
      const replace = makeLineReplace(context);
      return {
        name: context.vueLibraryName,
        targetDir: context.targetDir,
        lineReplace: (line: string) => replace(line.replace("template-vue-library", context.packageName)),
      };
    }),

    step(UpdateStepMachine, ({ context }) => ({
      fileId: "packageJson",
      promptMessage: `Fill in the "description" in ${path.join(context.path, "package.json")}, and add dependencies the library will need (its spec or SDK package, @tanstack/vue-query, vue-router).`,
    })),

    step(PromptStepMachine, ({ context }) => ({
      promptText: `How a SAF Vue library is laid out (keep to it as you add to ${context.packageName}):

- Public folders hold only what apps import, exported by glob: \`pages/\` holds each page's \`*Async.vue\` wrapper (the route component), \`components/\` the components apps place themselves. Imports keep the extension: \`${context.packageName}/pages/JobsAsync.vue\`.
- Everything else (each page's implementation, loader and strings, helpers, requests) goes under \`internal/\`, e.g. \`internal/pages/Jobs/JobsPage.vue\`, reached in the package as \`#internal/...\`. A glob exposes subfolders too, so nothing private goes in a public folder.
- No \`index.ts\` barrel.
- Every string goes through \`t()\` from \`useReverseT\` (\`#i18n.ts\`); keep each page's or component's strings in a \`*.strings.ts\` beside it and add them to \`strings.ts\`.
- Give each public page and component a leading doc comment in its \`<script setup>\` (what it shows, where it goes) and document every prop: they become the reference docs.

Make sure ${context.path} is covered by the root package.json "workspaces", and that the SPA using the library spreads \`${context.vueLibraryName.replace(/-/g, "_")}_strings\` into its strings and its icons into its icon set.`,
    })),

    step(CdStepMachine, ({ context }) => ({ path: context.targetDir })),
    step(CommandStepMachine, () => ({ command: "npm", args: ["install"] })),
    step(CdStepMachine, ({ context }) => ({ path: context.rootDir })),
    step(CommandStepMachine, () => ({
      command: "npm",
      args: ["exec", "saf-imports", "tsconfig", "generate", "--", "--write"],
    })),
    step(CdStepMachine, ({ context }) => ({ path: context.targetDir })),
    step(CommandStepMachine, () => ({ command: "npm", args: ["run", "typecheck"] })),
  ],
});

export default InitVueLibraryWorkflowDefinition;
