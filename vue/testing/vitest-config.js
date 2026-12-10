/*
Note: this file is in JS because for some reason, vitest-config.ts can't import TS files? Alas.
*/

import { defineConfig } from "vitest/config";
import { searchForWorkspaceRoot } from "vite";
import vue from "@vitejs/plugin-vue";
import vuetify from "vite-plugin-vuetify";
import os from "node:os";
import path from "node:path";
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

const setupFile = fileURLToPath(new URL("./vitest-setup.js", import.meta.url));
const vuePackageRoot = path.resolve(path.dirname(setupFile), "..");
const workspaceRoot = searchForWorkspaceRoot(process.cwd());

/** Paths Vite may read when resolving @saflib/* and platform test setup. */
function buildFsAllow() {
  const allow = [workspaceRoot];
  const saflibSubmodule = path.join(workspaceRoot, "saflib");
  if (existsSync(saflibSubmodule)) {
    allow.push(realpathSync(saflibSubmodule));
  }
  if (
    vuePackageRoot !== workspaceRoot &&
    !allow.includes(vuePackageRoot)
  ) {
    allow.push(vuePackageRoot);
  }
  return allow;
}

const fsAllow = buildFsAllow();

const ICONS_MODULE = "virtual:saf-test-mdi-icons";

/** Where `name` is installed for code in `fromDir` (Node's lookup: the nearest node_modules up the tree). */
function packageDir(fromDir, name) {
  for (let dir = fromDir; ; dir = path.dirname(dir)) {
    const candidate = path.join(dir, "node_modules", name);
    if (existsSync(candidate)) return realpathSync(candidate);
    if (path.dirname(dir) === dir) return null;
  }
}

/**
 * The `mdi-icons.ts` maps a package's tests can render: its own and its
 * workspace dependencies' (transitively). Empty when the package has no map
 * of its own, so packages that don't keep one aren't checked.
 */
function iconModules(root) {
  if (!existsSync(path.join(root, "mdi-icons.ts"))) return [];
  const found = [];
  const seen = new Set();
  const visit = (dir) => {
    if (seen.has(dir)) return;
    seen.add(dir);
    const map = path.join(dir, "mdi-icons.ts");
    if (existsSync(map)) found.push(map);
    let pkg;
    try {
      pkg = JSON.parse(readFileSync(path.join(dir, "package.json"), "utf8"));
    } catch {
      return;
    }
    for (const name of Object.keys({ ...pkg.dependencies, ...pkg.devDependencies })) {
      const dep = packageDir(dir, name);
      if (dep && !dep.includes(`${path.sep}node_modules${path.sep}`)) visit(dep);
    }
  };
  visit(root);
  return found;
}

/**
 * Provides `virtual:saf-test-mdi-icons`: every icon the package's tests may
 * render (see iconModules), or null when it keeps no map. The setup file hands
 * it to mountWithPlugins, which fails a test that renders an `mdi-*` icon
 * missing from it: the SPA would show nothing there.
 */
function testMdiIcons() {
  return {
    name: "saf-test-mdi-icons",
    resolveId(id) {
      return id === ICONS_MODULE ? `\0${ICONS_MODULE}` : null;
    },
    load(id) {
      if (id !== `\0${ICONS_MODULE}`) return null;
      // One config object (and so one plugin) serves every package in a
      // projects run: take the root from the environment loading the module.
      const modules = iconModules(this.environment?.config.root ?? process.cwd());
      if (!modules.length) return "export default null;";
      const imports = modules.map((m, i) => `import * as m${i} from ${JSON.stringify(m)};`).join("\n");
      const spread = modules.map((_, i) => `...Object.values(m${i})`).join(", ");
      return `${imports}\nexport default Object.assign({}, ${spread});`;
    },
  };
}

const baseTest = {
  fsModuleCache: true,
  isolate: false,
  // See @saflib/vitest's defaultMaxWorkers: duplicate cold imports per worker
  // cost more than extra workers gain.
  maxWorkers: Math.max(1, Math.min(4, os.availableParallelism() - 1)),
  environment: "jsdom",
  globals: true,
  exclude: ["**/e2e/**"],
  setupFiles: ["@saflib/vue/testing/vitest-setup"],
  env: {
    NODE_OPTIONS:
      "--disable-warning=DEP0040 --disable-warning=ExperimentalWarning",
  },
  // SPAs may have no unit tests until add-view extracts logic/composables.
  passWithNoTests: true,
  // Default Vitest is 5s; AsyncPage + MSW + dynamic imports use asyncUiWaitForOptions (10s).
  testTimeout: 15_000,
  server: {
    fs: {
      allow: fsAllow,
    },
    deps: {
      inline: ["vuetify", "vue-router"],
    },
  },
  mockReset: true,
};

const baseCoverage = {
  provider: "v8",
  reporter: ["text", "html"],
  exclude: [
    // main and router files don't need to be unit tested
    // prefer e2e tests for those.
    "**/main.ts",
    "**/router.ts",

    // Clearly these don't need to be unit tested
    "*.config.*",
    "**/*.d.ts",
    "**/__mocks__",

    // Strings files are pure localization data with no logic
    "**/*.strings.ts",

    // Loader files are simple prefetch wrappers
    "**/*.loader.ts",

    // Vue SFCs: thin templates; behavior is covered by Playwright and
    // by component tests that exercise interactions (not render smokes).
    "**/*.vue",

    // Test infrastructure
    "**/test-app.ts",
    "**/*.fixture.ts",
    "**/fixtures.ts",
    "**/fixtures/**",
  ],
};

const baseResolve = {
  dedupe: [
    "vue",
    "vue-router",
    "vuetify",
    "vue-i18n",
    "@vue/runtime-core",
    "@vue/runtime-dom",
    "@vue/reactivity",
    "@vue/shared",
  ],
};

/**
 * Default vitest config for Vue SPAs. Coverage is collected only when
 * you pass --coverage on the CLI.
 *
 * Root and saflib can each hoist Vue; mixed runtimes break AsyncPage /
 * Vuetify. A host monorepo's postinstall may remove nested saflib copies when
 * the root copy is present.
 */
export const defaultConfig = defineConfig({
  plugins: [vue(), vuetify(), testMdiIcons()],
  resolve: baseResolve,
  server: {
    fs: {
      allow: fsAllow,
    },
  },
  test: {
    ...baseTest,
    coverage: baseCoverage,
  },
});

/**
 * Vitest config that enforces coverage thresholds on every test run.
 * Coverage is always collected, and `npm run test` fails if thresholds
 * are not met — including when run by a workflow agent.
 */
export const defaultConfigWithCoverageEnforcement = defineConfig({
  plugins: [vue(), vuetify(), testMdiIcons()],
  resolve: baseResolve,
  server: defaultConfig.server,
  test: {
    ...baseTest,
    coverage: {
      ...baseCoverage,
      enabled: true,
      thresholds: {
        // Each file must independently meet thresholds — prevents high-coverage
        // logic files from masking untested Vue files or utilities.
        perFile: true,

        // Logic files: pure functions, should be exhaustively tested
        "**/*.logic.ts": {
          lines: 90,
          branches: 90,
          functions: 90,
          statements: 90,
        },

        // Composables with networking: integration-tested with mock server
        "**/use*.ts": {
          lines: 80,
          branches: 70,
          statements: 80,
        },
      },
    },
  },
});
