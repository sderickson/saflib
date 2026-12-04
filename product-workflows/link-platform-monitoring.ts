#!/usr/bin/env -S node --experimental-strip-types --disable-warning=ExperimentalWarning
/**
 * After product/init copies base/platform, link the platform deploy's
 * monitoring files to saflib's own, so they stay current as saflib moves:
 * SAF's default alert rules and the host-apt script. The deploy's upload
 * (zip) follows links, so the server gets the real files.
 *
 * Usage: node link-platform-monitoring.ts <deployDir> <saflibRoot>
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** Deploy-relative link → saflib-relative target. */
export const PLATFORM_MONITORING_LINKS: Record<string, string> = {
  "remote-assets/prometheus/rules/saf-default.rules.yml":
    "ops/prometheus/saf-default.rules.yml",
  "remote-assets/host-apt/host-apt-metrics.sh":
    "ops/prometheus/host-apt-metrics.sh",
};

/** Creates each missing link (relative, so the repo can move). Returns the links made. */
export function linkPlatformMonitoring(
  deployDir: string,
  saflibRoot: string,
): string[] {
  const made: string[] = [];
  for (const [link, target] of Object.entries(PLATFORM_MONITORING_LINKS)) {
    const linkPath = path.join(deployDir, link);
    if (fs.lstatSync(linkPath, { throwIfNoEntry: false })) continue;
    fs.mkdirSync(path.dirname(linkPath), { recursive: true });
    fs.symlinkSync(
      path.relative(path.dirname(linkPath), path.join(saflibRoot, target)),
      linkPath,
    );
    made.push(link);
  }
  return made;
}

const invokedAsCli =
  process.argv[1] !== undefined &&
  path.resolve(fileURLToPath(import.meta.url)) ===
    path.resolve(process.argv[1]);

if (invokedAsCli) {
  const [deployDir, saflibRoot] = process.argv.slice(2);
  if (!deployDir || !saflibRoot) {
    console.error(
      "Usage: link-platform-monitoring.ts <deployDir> <saflibRoot>",
    );
    process.exit(1);
  }
  const made = linkPlatformMonitoring(deployDir, saflibRoot);
  console.log(`link-platform-monitoring: ${made.length} link(s) made`);
}
