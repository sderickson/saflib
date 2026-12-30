import path from "node:path";
import { existsSync, lstatSync, readFileSync } from "node:fs";
import {
  defineWorkflow,
  step,
  stepSkipIf,
  getPackageName,
  parsePackageName,
  runCopyStep,
  runCdStep,
  runCommandStep,
  runTransformFileStep,
  type CopyStepInput,
  type CdStepInput,
  type CommandStepInput,
  type TransformFileStepInput,
} from "@saflib/workflows";
import { isEmbeddedProductMonorepo } from "@saflib/monorepo";
import { readOwner } from "./make-satellite.ts";
import {
  templatesProductRoot,
  templatesPlatformRoot,
  templatesScaffoldRoot,
  templatesSaflibRoot,
  resolveDeployDir,
  getDeployDirName,
} from "@saflib/templates";
import {
  findOutermostWorkspaceRoot,
  makeProductInitLineReplace,
  pickDevPort,
  productScriptsDir,
  skipGoldenStubPath,
  toProductMonorepoDevCompose,
  type InitProductWorkflowContext,
} from "./shared.ts";

interface InitProductInput {
  /** Product name in kebab-case (e.g. `notes`). */
  name: string;
  /** The product's domain (e.g. `notes.example.com`). Satellites derive it from their owner. */
  domain?: string;
  /** Copy only the product tree (skip the platform deploy and repo scaffold). */
  productOnly?: boolean;
  /**
   * `own` (default): the product has its own sign-in and account sites.
   * Another product's name: the product is a satellite that uses that
   * product's sign-in, under its domain.
   */
  identity?: string;
  /**
   * The port on this machine the dev stack is published on. Defaults to the
   * one the repo's other products use, or for its first, the next from 8100
   * that no repo beside it uses.
   */
  devPort?: string;
}

interface InitProductContext extends InitProductWorkflowContext {
  /** Repo root the workflow started in. */
  cwd: string;
  /** Outermost workspace root (where installs run when saflib is nested). */
  installRoot: string;
  /** The identity owner's name for a satellite; undefined when self-contained. */
  identityOwner?: string;
}

type C = InitProductContext;

const nodeScript = (script: string, ...args: string[]): CommandStepInput => ({
  command: "node",
  args: [
    "--experimental-strip-types",
    "--disable-warning=ExperimentalWarning",
    path.join(productScriptsDir, script),
    ...args,
  ],
});

/*
 * The engine rebuilds `context` before every step, so repo-level setup (the
 * platform deploy, scaffold, Kratos secrets) is decided per step from the
 * filesystem: each runs for a repo's first product and is skipped once done.
 */
const skipPlatformCopy = ({ context }: { context: C }) =>
  context.productOnly || context.platformExists;

// Runs after the platform copy (when `platformExists` is already true), so it
// checks for its own output instead.
const skipMonitoringLinks = ({ context }: { context: C }) =>
  context.productOnly ||
  !existsSync(path.join(resolveDeployDir(context.cwd), "remote-assets")) ||
  lstatSync(
    path.join(
      resolveDeployDir(context.cwd),
      "remote-assets",
      "prometheus",
      "rules",
      "saf-default.rules.yml",
    ),
    { throwIfNoEntry: false },
  ) !== undefined;

const skipScaffold = ({ context }: { context: C }) =>
  context.productOnly ||
  existsSync(path.join(context.cwd, ".github", "workflows"));

const skipKratosSecrets = ({ context }: { context: C }) =>
  context.productOnly ||
  !context.platformExists ||
  existsSync(
    path.join(
      resolveDeployDir(context.cwd),
      "remote-assets",
      ".env.kratos.secrets",
    ),
  );

// Same check the dev stack's `deps` service runs: every workspace package
// resolves each dependency to one copy at the root.
const checkDependencyAlignment = path.join(
  import.meta.dirname,
  "..",
  "docker",
  "dev",
  "check-dependency-alignment.ts",
);

/**
 * Creates a product from the golden templates: `base/product` becomes
 * `<name>/` (including its own deploy, `<name>/deploy`), and for a repo's first
 * product, `base/platform` becomes the shared platform deploy (`deploy/`: edge
 * Caddy + Kratos) and the repo scaffold (CI, root configs) is applied.
 */
export const InitProductWorkflowDefinition = defineWorkflow<
  InitProductInput,
  C
>({
  id: "product/init",

  description:
    "Create a new product (and, for a repo's first product, its platform deploy)",

  inputSchema: {
    type: "object",
    properties: {
      name: {
        type: "string",
        description: "Product name in kebab-case (e.g. notes)",
      },
      domain: {
        type: "string",
        description: "The product's domain (e.g. notes.example.com)",
      },
      productOnly: {
        type: "boolean",
        description:
          "Copy only the product tree (skip the platform deploy and repo scaffold). Used by CI smoke tests.",
      },
      identity: {
        type: "string",
        description:
          "own (default): the product has its own sign-in and account sites. Another product's name: a satellite that uses that product's sign-in, under its domain.",
      },
      devPort: {
        type: "string",
        description:
          "The port on this machine the dev stack is published on, e.g. 8140. Defaults to the one the repo's other products use, or for its first, the next (8100, 8110, ...) that no repo beside it uses.",
      },
    },
    required: ["name"],
  },

  context: ({ input, cwd }) => {
    const packageInfo = parsePackageName(getPackageName(cwd));
    const identityOwner =
      input.identity && input.identity !== "own" ? input.identity : undefined;
    const domain =
      input.domain ??
      (identityOwner
        ? `${input.name}.${readOwner(cwd, identityOwner).domain}`
        : undefined);
    if (!domain) {
      throw new Error(
        "product/init needs --domain for a product with its own sign-in.",
      );
    }
    if (input.devPort !== undefined && !/^[1-9]\d{3,4}$/.test(input.devPort)) {
      throw new Error(`--devPort should be a port number, not "${input.devPort}".`);
    }
    return {
      cwd,
      devPort: input.devPort ?? pickDevPort(cwd),
      installRoot: findOutermostWorkspaceRoot(cwd),
      productName: input.name,
      sharedPackagePrefix: `@${packageInfo.organizationName}/${input.name}`,
      organizationName: packageInfo.organizationName,
      packageName: "PACKAGE_NAME_UNUSED",
      serviceName: input.name,
      domainName: domain,
      escapedDomainName: domain.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      identityOwner,
      productOnly: input.productOnly ?? false,
      embeddedProductMonorepo: isEmbeddedProductMonorepo(cwd),
      platformExists: existsSync(
        path.join(resolveDeployDir(cwd), "package.json"),
      ),
    };
  },

  steps: [
    step<TransformFileStepInput, C>(
      "transform-file",
      runTransformFileStep,
      ({ context }) => ({
        filePath: path.join(context.cwd, "package.json"),
        description: `Add ${context.productName}/** and ${getDeployDirName()}/** workspaces, and scope saf-imports boundaries to the product`,
        transform: (content: string) => {
          const pkg = JSON.parse(content);
          pkg.workspaces = Array.from(
            new Set([
              ...pkg.workspaces,
              `${context.productName}/**`,
              `${getDeployDirName()}/**`,
            ]),
          ).sort();
          // `saf-imports boundaries` (run in CI) checks the product's packages;
          // saflib's own packages are import targets only.
          pkg.safImports ??= {};
          pkg.safImports.boundaries ??= {};
          pkg.safImports.boundaries.scope ??= [];
          const productScope = `dir:${context.productName}/**`;
          if (!pkg.safImports.boundaries.scope.includes(productScope)) {
            pkg.safImports.boundaries.scope.push(productScope);
          }
          return JSON.stringify(pkg, null, 2) + "\n";
        },
      }),
    ),

    step<CommandStepInput, C>("command", runCommandStep, () => ({
      command: "npm",
      args: ["exec", "prettier", "--", "package.json", "--write"],
    })),

    step<CopyStepInput, C>("copy", runCopyStep, ({ context }) => ({
      templateFiles: { product: templatesProductRoot },
      name: context.productName,
      targetDir: path.join(context.cwd, context.productName),
      lineReplace: makeProductInitLineReplace(context),
      // Expansion stubs (__subdomain-name__, __group-name__, …) stay in the
      // golden tree: dir trees (`__/…`) and stub filenames (`__…__-links.ts`).
      // The golden tree's own docs aren't the product's.
      skipSourcePath: skipGoldenStubPath,
    })),

    // Dropped stub `"path"` lines can leave empty `{ }` objects in tsconfig
    // references; strip those before npm install / saf-imports.
    step<CommandStepInput, C>("command", runCommandStep, ({ context }) =>
      nodeScript(
        "strip-stub-tsconfig-refs.ts",
        path.join(context.cwd, context.productName),
      ),
    ),

    // Relative paths out of the product still have the golden tree's depth.
    step<CommandStepInput, C>("command", runCommandStep, ({ context }) =>
      nodeScript(
        "fix-product-relative-paths.ts",
        path.join(context.cwd, context.productName),
        context.embeddedProductMonorepo ? "1" : "0",
      ),
    ),

    stepSkipIf<CopyStepInput, C>(
      skipPlatformCopy,
      "copy",
      runCopyStep,
      ({ context }) => ({
        templateFiles: { deploy: templatesPlatformRoot },
        name: context.productName,
        targetDir: resolveDeployDir(context.cwd),
        lineReplace: makeProductInitLineReplace(context),
      }),
    ),

    // SAF's alert rules and the host-apt script stay links to saflib's, so the
    // platform's monitoring picks up saflib's changes.
    stepSkipIf<CommandStepInput, C>(
      skipMonitoringLinks,
      "command",
      runCommandStep,
      ({ context }) =>
        nodeScript(
          "link-platform-monitoring.ts",
          resolveDeployDir(context.cwd),
          templatesSaflibRoot,
        ),
    ),

    // Products deploy to the platform's server and registry.
    step<TransformFileStepInput, C>(
      "transform-file",
      runTransformFileStep,
      ({ context }) => {
        const platformEnv = path.join(
          resolveDeployDir(context.cwd),
          "env.remote",
        );
        return {
          filePath: path.join(
            context.cwd,
            context.productName,
            "deploy",
            "env.remote",
          ),
          description:
            "Use the platform deploy's server and container registry",
          transform: (content: string) => {
            if (!existsSync(platformEnv)) return content;
            const platform = readFileSync(platformEnv, "utf8");
            let next = content;
            for (const key of ["SSH_HOSTNAME", "CONTAINER_REGISTRY"]) {
              const line = new RegExp(`^${key}=.*$`, "m").exec(platform)?.[0];
              if (line)
                next = next.replace(new RegExp(`^${key}=.*$`, "m"), line);
            }
            return next;
          },
        };
      },
    ),

    stepSkipIf<CopyStepInput, C>(
      skipScaffold,
      "copy",
      runCopyStep,
      ({ context }) => ({
        templateFiles: { scaffold: templatesScaffoldRoot },
        name: context.productName,
        targetDir: context.cwd,
        lineReplace: makeProductInitLineReplace(context),
      }),
    ),

    step<TransformFileStepInput, C>(
      "transform-file",
      runTransformFileStep,
      ({ context }) => ({
        filePath: path.join(context.cwd, "vitest.config.ts"),
        skipIfMissing: true,
        description: `Add ${context.productName} vitest projects to root vitest.config.ts`,
        transform: (content: string) => {
          const projectLine = `      "${context.productName}/**/vitest.config.{ts,js,mts,mjs}",`;
          if (content.includes(projectLine)) return content;
          return content.replace(
            /(\/\/ BEGIN WORKFLOW AREA test-product-dependencies FOR product\/init\n)/,
            `$1${projectLine}\n`,
          );
        },
      }),
    ),

    step<TransformFileStepInput, C>(
      "transform-file",
      runTransformFileStep,
      ({ context }) => ({
        filePath: path.join(
          context.cwd,
          context.productName,
          "dev",
          "docker-compose.yaml",
        ),
        description: "Rewrite the dev compose for the product monorepo layout",
        transform: toProductMonorepoDevCompose,
      }),
    ),

    step<TransformFileStepInput, C>(
      "transform-file",
      runTransformFileStep,
      ({ context }) => ({
        filePath: path.join(
          context.cwd,
          context.productName,
          "dev",
          "docker-compose.dev-site.yaml",
        ),
        description:
          "Rewrite the dev-site compose for the product monorepo layout",
        transform: toProductMonorepoDevCompose,
      }),
    ),

    step<CommandStepInput, C>("command", runCommandStep, ({ context }) => {
      const remoteAssets = path.join(
        context.cwd,
        context.productName,
        "deploy",
        "remote-assets",
      );
      return {
        command: "mv",
        args: [
          path.join(remoteAssets, `env.${context.productName}.secrets`),
          path.join(remoteAssets, `.env.${context.productName}.secrets`),
        ],
      };
    }),

    // A satellite drops its own sign-in and account sites and moves under its
    // identity owner's domain.
    stepSkipIf<CommandStepInput, C>(
      ({ context }) => !context.identityOwner,
      "command",
      runCommandStep,
      ({ context }) =>
        nodeScript(
          "make-satellite.ts",
          context.cwd,
          context.productName,
          context.identityOwner!,
          path.relative(context.cwd, resolveDeployDir(context.cwd)),
        ),
    ),

    // Nested monorepos (product repo → saflib): install at the outermost
    // workspace root so the new product's packages are linked.
    step<CdStepInput, C>("cd", runCdStep, ({ context }) => ({
      path: context.installRoot,
    })),

    step<CommandStepInput, C>("command", runCommandStep, () => ({
      command: "npm",
      args: ["install"],
    })),

    // Refresh env.ts under the new product only (stub packages were omitted
    // from the copy); workspace-wide generate-all would rewrite other packages.
    step<CommandStepInput, C>("command", runCommandStep, ({ context }) =>
      nodeScript(
        "regenerate-product-env.ts",
        path.join(context.cwd, context.productName),
      ),
    ),

    step<CommandStepInput, C>("command", runCommandStep, ({ context }) => ({
      command: "touch",
      args: [path.join(context.cwd, context.productName, "dev", ".env")],
    })),

    step<CdStepInput, C>("cd", runCdStep, ({ context }) => ({
      path: context.cwd,
    })),

    step<CommandStepInput, C>("command", runCommandStep, () => ({
      command: "npm",
      args: ["exec", "saf-imports", "tsconfig", "generate", "--", "--write"],
    })),

    // Drop the golden stub tables' migrations and regenerate a baseline from
    // the schemas that actually shipped.
    step<CommandStepInput, C>("command", runCommandStep, ({ context }) =>
      nodeScript(
        "reset-product-db-migrations.ts",
        path.join(context.cwd, context.productName, "service", "db"),
      ),
    ),

    step<CdStepInput, C>("cd", runCdStep, ({ context }) => ({
      path: path.join(context.cwd, context.productName, "service", "db"),
    })),

    step<CommandStepInput, C>("command", runCommandStep, () => ({
      command: "npm",
      args: ["run", "generate"],
    })),

    // The product's packages were copied after the first install; refresh so
    // their own devDependencies (e.g. openapi-typescript on spec) are linked.
    step<CdStepInput, C>("cd", runCdStep, ({ context }) => ({
      path: context.installRoot,
    })),

    step<CommandStepInput, C>("command", runCommandStep, () => ({
      command: "npm",
      args: ["install"],
    })),

    step<CommandStepInput, C>("command", runCommandStep, ({ context }) => ({
      command: "node",
      args: [
        "--experimental-strip-types",
        "--disable-warning=ExperimentalWarning",
        checkDependencyAlignment,
        context.installRoot,
      ],
    })),

    // The copy skips dist/; generate OpenAPI types/JSON for each spec package.
    step<CommandStepInput, C>("command", runCommandStep, ({ context }) =>
      nodeScript(
        "generate-product-specs.ts",
        path.join(context.cwd, context.productName),
      ),
    ),

    stepSkipIf<CdStepInput, C>(
      skipKratosSecrets,
      "cd",
      runCdStep,
      ({ context }) => ({
        path: resolveDeployDir(context.cwd),
      }),
    ),

    stepSkipIf<CommandStepInput, C>(
      skipKratosSecrets,
      "command",
      runCommandStep,
      () => ({
        command: "npm",
        args: ["run", "regen-kratos-secrets"],
      }),
    ),

    step<CdStepInput, C>("cd", runCdStep, ({ context }) => ({
      path: context.cwd,
    })),

    step<CommandStepInput, C>("command", runCommandStep, () => ({
      command: "npm",
      args: ["exec", "saf-docker", "--", "generate"],
    })),
  ],
});

export default InitProductWorkflowDefinition;
