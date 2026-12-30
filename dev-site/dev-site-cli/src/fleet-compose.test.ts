import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { fleetComposeArgs, fleetComposeEnv, saflibRoot } from "./fleet-compose.ts";

describe("fleet compose", () => {
  it("names compose files that exist in this checkout", () => {
    const args = fleetComposeArgs("up");
    const files = args.filter((_, i) => args[i - 1] === "-f");
    expect(files).toHaveLength(2);
    for (const file of files) expect(existsSync(path.join(saflibRoot(), file))).toBe(true);
  });

  it("drops the prefix npx leaves, which would send npm to the wrong folder", () => {
    expect(
      fleetComposeEnv({ PATH: "/bin", npm_config_prefix: "saflib" }, { gitDir: "/g", opsDir: "/o", runnerDir: "/r" }),
    ).toEqual({ PATH: "/bin", SAF_GIT_DIR: "/g", SAF_DEV_SITE_OPS_DIR: "/o", SAF_DEV_SITE_RUNNER_DIR: "/r" });
  });
});
