import { describe, expect, it } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { linkPlatformMonitoring } from "./link-platform-monitoring.ts";

describe("linkPlatformMonitoring", () => {
  it("links the rules and host-apt script to saflib's, relatively, once", () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "link-mon-"));
    const saflib = path.join(root, "saflib");
    fs.mkdirSync(path.join(saflib, "ops", "prometheus"), { recursive: true });
    fs.writeFileSync(
      path.join(saflib, "ops", "prometheus", "saf-default.rules.yml"),
      "groups: []\n",
    );
    fs.writeFileSync(
      path.join(saflib, "ops", "prometheus", "host-apt-metrics.sh"),
      "#!/bin/sh\n",
    );
    const deploy = path.join(root, "deploy");

    expect(linkPlatformMonitoring(deploy, saflib)).toHaveLength(2);
    const rules = path.join(
      deploy,
      "remote-assets",
      "prometheus",
      "rules",
      "saf-default.rules.yml",
    );
    expect(fs.readlinkSync(rules)).toBe(
      "../../../../saflib/ops/prometheus/saf-default.rules.yml",
    );
    expect(fs.readFileSync(rules, "utf8")).toBe("groups: []\n");
    expect(linkPlatformMonitoring(deploy, saflib)).toEqual([]);
  });
});
