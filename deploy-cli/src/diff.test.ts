import { describe, expect, it } from "vitest";
import { compareDeploy, describeDeployDiff, parseDeployedState } from "./diff.ts";

const output = [
  "Welcome to Ubuntu",
  'SAF-DEPLOYED release {"released_at":"2026-12-15T00:00:00.000Z","commits":{"root":"abc123def4567890","saflib":"x"},"assets_hash":"assets-1","tickets":[]}',
  "SAF-DEPLOYED container ghcr.io/o/app-monolith:latest in-1",
  "SAF-DEPLOYED container ghcr.io/o/app-forms-job:latest f-1",
].join("\n");

const local = (monolith: string, assetsHash = "assets-1") => ({
  images: [
    { image: "app-monolith", platform: "linux/amd64", inputHash: monolith, sources: ["shop"] },
    { image: "app-monolith", platform: "linux/arm64", inputHash: `${monolith}-arm`, sources: ["shop"] },
    { image: "app-forms-job", platform: "linux/amd64", inputHash: "f-1", sources: ["forms"] },
  ],
  assetsHash,
});

describe("parseDeployedState", () => {
  it("reads the stamp and containers, skipping other lines", () => {
    const state = parseDeployedState(output);
    expect(state.release?.assets_hash).toBe("assets-1");
    expect(state.containers).toEqual([
      { image: "ghcr.io/o/app-monolith:latest", inputHash: "in-1" },
      { image: "ghcr.io/o/app-forms-job:latest", inputHash: "f-1" },
    ]);
  });

  it("has no stamp when the server has none", () => {
    expect(parseDeployedState("SAF-DEPLOYED release \n").release).toBeNull();
  });
});

describe("compareDeploy", () => {
  it("is unchanged when every image runs a hash this checkout builds and the assets match", () => {
    const diff = compareDeploy(local("in-1"), parseDeployedState(output));
    expect(diff.changed).toBe(false);
    expect(describeDeployDiff(diff).at(-1)).toMatch(/runs what this checkout/);
  });

  it("is changed when an image's inputs moved", () => {
    const diff = compareDeploy(local("in-2"), parseDeployedState(output));
    expect(diff.images.filter((i) => i.changed).map((i) => i.image)).toEqual(["app-monolith"]);
    expect(diff.images[0]!.sources).toEqual(["shop"]);
    expect(diff.changed).toBe(true);
  });

  it("is changed when remote-assets differ, or an image isn't running there", () => {
    expect(compareDeploy(local("in-1", "assets-2"), parseDeployedState(output)).assets.changed).toBe(true);
    const missing = compareDeploy(local("in-1"), parseDeployedState(output.split("\n").slice(0, 3).join("\n")));
    expect(missing.images.find((i) => i.image === "app-forms-job")!.changed).toBe(true);
  });

  it("is changed when the last deploy never got its files into use", () => {
    const diff = compareDeploy(local("in-1"), parseDeployedState(`${output}\nSAF-DEPLOYED unfinished`));
    expect(diff).toMatchObject({ changed: true, unfinished: true });
    expect(describeDeployDiff(diff)).toContain("Its last deploy didn't finish.");
  });

  it("compares a one-shot job with its pulled image once its container was pruned", () => {
    const pruned = parseDeployedState(
      [...output.split("\n").slice(0, 3), "SAF-DEPLOYED image ghcr.io/o/app-forms-job:latest f-1"].join("\n"),
    );
    const job = compareDeploy(local("in-1"), pruned).images.find((i) => i.image === "app-forms-job")!;
    expect(job).toMatchObject({ changed: false, fromImage: true });
    expect(compareDeploy(local("in-1"), pruned).changed).toBe(false);
  });
});
