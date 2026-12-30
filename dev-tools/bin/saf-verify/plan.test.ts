import { describe, expect, it } from "vitest";
import { planChecks, type PlanInput } from "./plan.ts";

const base: PlanInput = {
  root: "/repo",
  label: ".",
  workspaceChecks: true,
  boundaries: true,
  full: false,
  base: "abc",
  affectedSources: ["pkg/a.ts"],
  branchChanges: [{ path: "pkg/a.ts", status: "M" }],
  recentChanges: [{ path: "pkg/a.ts", status: "M" }],
  scripts: { typecheck: "tsc" },
  fitTests: ["fit.test.ts"],
  flakeRuns: 2,
  flakeCompanions: [],
};
const names = (input: Partial<PlanInput>) => planChecks({ ...base, ...input }).map((c) => c.name);

describe("planChecks", () => {
  it("runs nothing when no code changed", () => {
    expect(names({ branchChanges: [{ path: "docs/a.md", status: "M" }] })).toEqual([]);
  });

  it("scopes tests to what changed since the last pass, and runs fit tests only when files were added or moved", () => {
    expect(names({})).toEqual(["tsconfig references", "package boundaries", "typecheck", "branch review (saf-analyze-package)", "tests affected by the change"]);
    expect(planChecks(base).at(-1)!.command).toContain("vitest related --run 'pkg/a.ts'");
    expect(names({ recentChanges: [{ path: "pkg/b.ts", status: "A" }] })).toContain("layout (fit) tests");
  });

  it("runs every test, and so not the fit tests separately, when a shared file changed", () => {
    const checks = planChecks({ ...base, affectedSources: null, recentChanges: [{ path: "vitest.config.ts", status: "A" }] });
    expect(checks.map((c) => c.name)).not.toContain("layout (fit) tests");
    expect(checks.at(-1)!.command).toBe("npx vitest run --reporter=agent");
  });

  it("runs changed test files together in one shuffled worker, with their neighbors", () => {
    const checks = planChecks({ ...base, recentChanges: [{ path: "pkg/a.test.ts", status: "M" }], flakeCompanions: ["pkg/b.test.ts"] });
    const flake = checks.filter((c) => c.name.startsWith("changed tests"));
    expect(flake.map((c) => c.command.match(/--sequence.seed=(\d)/)![1])).toEqual(["1", "2"]);
    expect(flake[0]!.command).toContain("'pkg/a.test.ts' 'pkg/b.test.ts'");
  });

  it("leaves workspace checks to the top repo, and runs every test with --full", () => {
    expect(names({ workspaceChecks: false, label: "saflib" })).toEqual(["saflib: branch review (saf-analyze-package)", "saflib: tests affected by the change"]);
    expect(names({ full: true })).toContain("all tests");
    expect(names({ workspaceOnly: true })).toEqual(["tsconfig references", "package boundaries", "typecheck"]);
  });

  it("with --full, runs a submodule's affected tests when asked to (its own CI runs them all)", () => {
    expect(names({ full: true, label: "saflib", workspaceChecks: false, affectedTestsOnly: true })).toContain("saflib: tests affected by the change");
    expect(names({ full: true, affectedTestsOnly: false })).toContain("all tests");
  });

  it("gives each flake run a different random sample when more test files changed than one runs", () => {
    const many = Array.from({ length: 40 }, (_, i) => ({ path: `pkg/t${i}.test.ts`, status: "M" as const }));
    const flake = planChecks({ ...base, recentChanges: many, flakeSeed: 7 }).filter((c) => c.name.startsWith("changed tests"));
    const files = flake.map((c) => c.command.match(/'pkg\/t\d+\.test\.ts'/g)!);
    expect(files.map((f) => f.length)).toEqual([15, 15]);
    expect(files[0]).not.toEqual(files[1]);
    expect(flake[0]!.name).toContain("15 of 40 files, sample 8");
    // Reproducible from the seed.
    expect(planChecks({ ...base, recentChanges: many, flakeSeed: 7 }).at(-2)!.command).toBe(flake[0]!.command);
  });
});
