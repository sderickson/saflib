import { describe, expect, it } from "vitest";
import {
  dropBrokenDependents,
  resolvedDependencyKeys,
} from "./lockfile-ops.ts";

describe("dropBrokenDependents", () => {
  const packages = () => ({
    "": { dependencies: { app: "*" } },
    app: { dependencies: { driver: "^1.0.0", other: "^1.0.0" } },
    "node_modules/app": { link: true, resolved: "app" },
    "node_modules/driver": {
      version: "1.0.0",
      dependencies: { "url-parser": "^1.0.0" },
    },
    "node_modules/url-parser": {
      version: "1.0.0",
      dependencies: { punycode: "^1.0.0" },
    },
    "node_modules/punycode": { version: "1.0.0" },
    "node_modules/other": {
      version: "1.0.0",
      dependencies: { "never-locked": "*" },
      peerDependencies: { punycode: "*" },
      peerDependenciesMeta: { punycode: { optional: true } },
    },
  });

  it("drops everything that needed a removed package, up to the workspaces", () => {
    const lock: Parameters<typeof dropBrokenDependents>[0] = packages();
    const before = resolvedDependencyKeys(lock);
    delete lock["node_modules/punycode"];

    expect(dropBrokenDependents(lock, before)).toEqual([
      "node_modules/url-parser",
      "node_modules/driver",
    ]);
    // Already unresolved before, or an optional peer: not ours to touch.
    expect(Object.keys(lock)).toEqual([
      "",
      "app",
      "node_modules/app",
      "node_modules/other",
    ]);
  });

  it("keeps packages that can load another copy", () => {
    const lock: Parameters<typeof dropBrokenDependents>[0] = {
      ...packages(),
      "node_modules/url-parser/node_modules/punycode": { version: "1.0.0" },
    };
    const before = resolvedDependencyKeys(lock);
    delete lock["node_modules/url-parser/node_modules/punycode"];
    expect(dropBrokenDependents(lock, before)).toEqual([]);
  });
});
