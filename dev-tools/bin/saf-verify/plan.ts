/**
 * Which checks `saf-verify` runs for one repo, from what changed. Pure, so
 * the scoping rules are testable without a repo.
 */
import type { ChangedFile } from "@saflib/git/working-tree/changes";
import { isTestFile } from "./test-hygiene.ts";

/** One command to run, and what to tell the agent when it fails. */
export interface Check {
  name: string;
  /** Shell command, run from `cwd`. */
  command: string;
  cwd: string;
  /** One line on how to fix a failure, when there's a usual fix. */
  hint?: string;
}

/** What the plan is built from. */
export interface PlanInput {
  /** Repo root (absolute). */
  root: string;
  /** The repo's path from the top repo (`.` for the top repo itself). */
  label: string;
  /** Run the whole-workspace checks (tsconfig, boundaries, typecheck): the top repo only, since it covers its submodules. */
  workspaceChecks: boolean;
  /** Check package boundaries (the repo configures `safImports`, which holds the boundary rules' baseline). */
  boundaries: boolean;
  /** Only the workspace checks: the top repo hasn't changed, but a submodule it covers has. */
  workspaceOnly?: boolean;
  full: boolean;
  /** The branch's fork point from the base branch. */
  base: string;
  /** Where tests are scoped from: the last passing state, or the fork point. */
  testsSince: string;
  /** Files changed since the fork point. */
  branchChanges: ChangedFile[];
  /** Files changed since `testsSince`. */
  recentChanges: ChangedFile[];
  /** Root `package.json` scripts. */
  scripts: Record<string, string>;
  /** Layout ("fit") test files, from `safVerify.fit` in the root `package.json`. */
  fitTests: string[];
  /** How many times to run changed test files together in one worker. */
  flakeRuns: number;
  /** Unchanged test files to run alongside the changed ones (their neighbors), so they share a worker with others. */
  flakeCompanions: string[];
}

const CODE = /\.(ts|tsx|mts|cts|vue|js|mjs|cjs|json|ya?ml)$/;
/** At most this many changed test files go through the flake runs. */
const MAX_FLAKE_FILES = 15;

const q = (s: string) => `'${s.replaceAll("'", "'\\''")}'`;

/** The checks for one repo, cheapest first. */
export function planChecks(input: PlanInput): Check[] {
  const { root, full } = input;
  const codeChanged = input.workspaceOnly || input.branchChanges.some((f) => CODE.test(f.path));
  if (!codeChanged && !full) return [];
  const checks: Check[] = [];
  const at = (name: string) => (input.label === "." ? name : `${input.label}: ${name}`);

  if (input.workspaceChecks) {
    checks.push({
      name: at("tsconfig references"),
      command: "npm exec --silent saf-imports tsconfig check",
      cwd: root,
      hint: "npm exec saf-imports tsconfig sync",
    });
    if (input.boundaries) checks.push({
      name: at("package boundaries"),
      command: "npm exec --silent saf-imports boundaries",
      cwd: root,
      hint: "Import across layers only as saflib/imports' rules allow; move the code or the dependency.",
    });
  }

  if (input.workspaceOnly) {
    if (input.scripts.typecheck) checks.push({ name: at("typecheck"), command: "npm run --silent typecheck", cwd: root });
    return checks;
  }

  const layoutChanged = full || input.recentChanges.some((f) => f.status !== "M");
  if (input.fitTests.length && layoutChanged && !full) {
    checks.push({
      name: at("layout (fit) tests"),
      command: `npx vitest run ${input.fitTests.map(q).join(" ")} --reporter=agent`,
      cwd: root,
      hint: "Files go where the workflows put them: handlers/ and requests/ mirror routes/, helpers start with _.",
    });
  }

  if (input.workspaceChecks && input.scripts.typecheck) {
    checks.push({ name: at("typecheck"), command: "npm run --silent typecheck", cwd: root });
  }

  checks.push({
    name: at("branch review (saf-analyze-package)"),
    command: `npm exec --silent -- saf-analyze-package --since ${input.base} --strict`,
    cwd: root,
    hint: "Reference docs behind: run `npm exec saf-docs generate` in the package. Add the missing doc comments. Committed changes only.",
  });

  checks.push(
    full
      ? { name: at("all tests"), command: "npx vitest run --reporter=agent", cwd: root }
      : {
          name: at("tests affected by the change"),
          command: `npx vitest run --changed ${input.testsSince} --passWithNoTests --reporter=agent`,
          cwd: root,
        },
  );

  const changedTests = [...new Set(input.recentChanges.filter((f) => f.status !== "D" && isTestFile(f.path)).map((f) => f.path))]
    .slice(0, MAX_FLAKE_FILES);
  if (changedTests.length && input.flakeRuns > 0) {
    for (let run = 1; run <= input.flakeRuns; run++) {
      checks.push({
        name: at(`changed tests in one worker, shuffled (${run}/${input.flakeRuns})`),
        command: `npx vitest run ${[...changedTests, ...input.flakeCompanions].map(q).join(" ")} --no-file-parallelism --maxWorkers=1 --sequence.shuffle.files --sequence.seed=${run} --passWithNoTests --reporter=agent`,
        cwd: root,
        hint: "Passes alone but not after other files in the same worker: it depends on state another file leaves (vi.mock, timers, globals, env) or on order.",
      });
    }
  }
  return checks;
}
