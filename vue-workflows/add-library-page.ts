import path from "node:path";
import { existsSync, readFileSync } from "node:fs";
import {
  defineWorkflow,
  step,
  makeLineReplace,
  runCopyStep,
  runUpdateStep,
  runPromptStep,
  runCommandStep,
  type CopyStepInput,
  type UpdateStepInput,
  type PromptStepInput,
  type CommandStepInput,
} from "@saflib/workflows";
import { kebabCaseToPascalCase, kebabCaseToSnakeCase } from "@saflib/utils";
import { templatesSaflibRoot, vueLibraryStubRoot } from "@saflib/templates";

const pageTemplates = path.join(vueLibraryStubRoot, "internal", "pages");
const componentsDoc = path.join(templatesSaflibRoot, "vue", "docs", "02-components.md");
const i18nDoc = path.join(templatesSaflibRoot, "vue", "docs", "03-i18n.md");
const testingDoc = path.join(templatesSaflibRoot, "vue", "docs", "04-testing.md");

interface VueAddLibraryPageInput {
  /** Kebab-case page name, e.g. `security-scans` (files become `SecurityScans*`). */
  name: string;
  /** What the page should show and do. Passed to the agent filling it in. */
  prompt?: string;
}

interface VueAddLibraryPageContext {
  cwd: string;
  /** Fills `__TargetName__` / `__target_name__` in the templates. */
  targetName: string;
  /** Fills `__vue_library_name__` (the strings aggregate's name). */
  vueLibraryName: string;
  packageName: string;
  prompt?: string;
}

function readPackageName(cwd: string): string {
  const pj = path.join(cwd, "package.json");
  if (!existsSync(pj)) {
    throw new Error(`No package.json in ${cwd}: run vue/add-library-page from a Vue library package (see vue/init-library).`);
  }
  return (JSON.parse(readFileSync(pj, "utf8")) as { name: string }).name;
}

/**
 * Adds a page to a Vue library package (one made by `vue/init-library`, whose
 * pages other apps import): the public `pages/<Name>Async.vue` route
 * component, and `internal/pages/<Name>Page.vue` with its loader, strings and
 * test, the strings registered in the library's `strings.ts`. Run from the
 * library package. For a page in an SPA, use `vue/add-view`.
 */
export const VueAddLibraryPageWorkflowDefinition = defineWorkflow<
  VueAddLibraryPageInput,
  VueAddLibraryPageContext
>({
  id: "vue/add-library-page",

  description:
    "Add a page to a Vue library package: pages/<Name>Async.vue, and its page, loader, strings and test under internal/pages/.",

  inputSchema: {
    type: "object",
    properties: {
      name: {
        type: "string",
        description: "Kebab-case page name (e.g. 'security-scans'); files become SecurityScansAsync.vue, SecurityScansPage.vue, ...",
      },
      prompt: {
        type: "string",
        description: "What the page should show and do, e.g. 'list security scans with their findings'. Passed to the agent implementing it.",
      },
    },
    required: ["name"],
  },

  context: ({ input, cwd }) => {
    if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(input.name)) {
      throw new Error(`Page name must be kebab-case (e.g. 'security-scans'), got '${input.name}'`);
    }
    if (input.name.endsWith("-page") || input.name.endsWith("-async")) {
      throw new Error("Page name cannot end with '-page' or '-async'; those suffixes are added");
    }
    return {
      cwd,
      targetName: input.name,
      vueLibraryName: path.basename(cwd),
      packageName: readPackageName(cwd),
      prompt: input.prompt,
    };
  },

  steps: [
    step<CopyStepInput, VueAddLibraryPageContext>("copy", runCopyStep, ({ context }) => ({
      templateFiles: {
        async: path.join(vueLibraryStubRoot, "pages", "__TargetName__Async.vue"),
        page: path.join(pageTemplates, "__TargetName__Page.vue"),
        loader: path.join(pageTemplates, "__TargetName__.loader.ts"),
        strings: path.join(pageTemplates, "__TargetName__.strings.ts"),
        test: path.join(pageTemplates, "__TargetName__Page.test.ts"),
        stringsIndex: path.join(vueLibraryStubRoot, "strings.ts"),
      },
      // Paths are taken relative to the library root, so files land at
      // pages/ and internal/pages/ in the package.
      templateRoot: vueLibraryStubRoot,
      name: context.targetName,
      targetDir: context.cwd,
      lineReplace: makeLineReplace(context),
    })),

    step<UpdateStepInput, VueAddLibraryPageContext>("update", runUpdateStep, ({ context }) => {
      const pascal = kebabCaseToPascalCase(context.targetName);
      return {
        fileId: "loader",
        prompt: `${context.prompt ? `Task: ${context.prompt}\n\n` : ""}Fill in **internal/pages/${pascal}.loader.ts**: return the TanStack queries ${pascal}Page needs before it renders. \`${pascal}Async.vue\` passes the loader to \`AsyncPage\`, which shows loading and errors and renders the page once they've loaded.

* Queries come from the feature's \`-sdk\` package: one \`requests/<group>/<op>.ts\` per route, named like the spec's route file, so a route's request sits with its spec and handler. Add a missing one there with the \`sdk/add-query\` or \`sdk/add-mutation\` workflow (run from the sdk package). A library that still keeps its queries under \`internal/requests/\` has no \`-sdk\` package yet: add to those there.
* Filters or paging the page changes belong in the loader as refs, passed into the queries (see jobs-vue's \`Jobs.loader.ts\`).`,
      };
    }),

    step<UpdateStepInput, VueAddLibraryPageContext>("update", runUpdateStep, ({ context }) => {
      const pascal = kebabCaseToPascalCase(context.targetName);
      const key = kebabCaseToSnakeCase(context.targetName);
      return {
        fileId: "page",
        prompt: `${context.prompt ? `Task: ${context.prompt}\n\n` : ""}Implement **internal/pages/${pascal}Page.vue**, and give **pages/${pascal}Async.vue** its doc comment (what the page shows and who uses it; it becomes the reference docs).

* Render the loader's data directly (or through \`computed\`); the Async wrapper has already waited for it, so no loading states for loader data.
* All copy goes in \`internal/pages/${pascal}.strings.ts\` (the \`${key}\` object, already registered in \`strings.ts\`) and through \`t()\` from \`useReverseT\` (\`#i18n.ts\`). Interpolation uses \`{name}\`, never \`{{name}}\`.
* Extract sub-components into \`internal/pages/\` (or \`internal/components/\`) with simple props: values to render, not queries or mutations.
* Every error must reach the user: failed mutations go to the snackbar automatically; don't swallow them.
* Admin pages use the admin components in \`@saflib/vue/components/admin/\` (AdminPageTitle, AdminToolbar, ...), as ops-vue's and jobs-vue's pages do.
* Any MDI icon the page uses goes in the library's \`mdi-icons.ts\`.

See ${componentsDoc} and ${i18nDoc}.`,
      };
    }),

    step<UpdateStepInput, VueAddLibraryPageContext>("update", runUpdateStep, ({ context }) => {
      const pascal = kebabCaseToPascalCase(context.targetName);
      return {
        fileId: "test",
        prompt: `Write **internal/pages/${pascal}Page.test.ts**: mount the page with \`mountTestApp\` (\`#test-app.ts\`), mock its requests with \`setupMockServer\` from \`@saflib/sdk/testing/mock\`, and cover what it renders and what its actions send. See jobs-vue's \`JobsPage.test.ts\` for the pattern, and ${testingDoc}.`,
      };
    }),

    step<PromptStepInput, VueAddLibraryPageContext>("prompt", runPromptStep, ({ context }) => {
      const pascal = kebabCaseToPascalCase(context.targetName);
      return {
        prompt: `The library doesn't own routes: the SPA that uses ${context.packageName} does. Route to \`${context.packageName}/pages/${pascal}Async.vue\` there (for admin pages, in the product admin's router and nav), and make sure that SPA spreads \`${context.vueLibraryName.replace(/-/g, "_")}_strings\` into its strings and merges the library's icons. If no SPA uses the page yet, say so in your summary.`,
      };
    }),

    step<CommandStepInput, VueAddLibraryPageContext>("command", runCommandStep, () => ({
      command: "npm",
      args: ["run", "typecheck"],
    })),

    step<CommandStepInput, VueAddLibraryPageContext>("command", runCommandStep, () => ({
      command: "npm",
      args: ["run", "test"],
    })),
  ],
});

export default VueAddLibraryPageWorkflowDefinition;
