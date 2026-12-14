import client from "@prometheus-io/client";
import type { DbKey } from "@saflib/drizzle";
import { getServiceName, getSafReporters } from "@saflib/node";
import {
  getBuildInfo,
  getReleaseInfo,
  type BuildInfo,
  type ReleaseInfo,
} from "@saflib/node/git-hashes";
import { recordBoot, type OpsBoot } from "@saflib/ops-db";
import type { OpsSupportSource } from "./support/source.ts";

function serviceName(): string {
  try {
    return getServiceName();
  } catch {
    return "unknown";
  }
}

function parseDate(value: string | undefined): Date | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

/**
 * `saf_build_info{service_name, build_ref, commit_root, commit_saflib} 1`, the
 * Prometheus convention for exposing a build as labels, so graphs can mark
 * deploys.
 */
export function registerBuildInfoMetric(info: BuildInfo | undefined, service: string) {
  const name = "saf_build_info";
  const existing = client.register.getSingleMetric(name);
  const gauge =
    (existing as client.Gauge<string> | undefined) ??
    new client.Gauge({
      name,
      help: "Build of the running process (always 1; the build is in the labels)",
      labelNames: ["service_name", "build_ref", "commit_root", "commit_saflib"],
    });
  gauge.reset();
  gauge.set(
    {
      service_name: service,
      build_ref: info?.buildRef ?? "unknown",
      commit_root: info?.commits?.root ?? "unknown",
      commit_saflib: info?.commits?.saflib ?? "unknown",
    },
    1,
  );
}

/**
 * `saf_release_timestamp_seconds{service_name}`: when the deploy that started
 * this process ran (its release stamp). Alert rules use it to tell restarts
 * caused by a deploy from a crash loop.
 */
export function registerReleaseMetric(release: ReleaseInfo | undefined, service: string) {
  const releasedAt = parseDate(release?.released_at);
  const name = "saf_release_timestamp_seconds";
  const existing = client.register.getSingleMetric(name);
  const gauge =
    (existing as client.Gauge<string> | undefined) ??
    new client.Gauge({
      name,
      help: "Unix time of the deploy that started this process (from its release stamp)",
      labelNames: ["service_name"],
    });
  gauge.reset();
  if (releasedAt) gauge.set({ service_name: service }, releasedAt.getTime() / 1000);
}

/**
 * Record this process's start in ops-db and publish `saf_build_info`.
 * Never throws: a failure is logged and resolves to `undefined`.
 */
export async function recordCurrentBoot(
  dbKey: DbKey,
  info: BuildInfo | undefined = getBuildInfo(),
  release: ReleaseInfo | undefined = getReleaseInfo(),
): Promise<OpsBoot | undefined> {
  const service = serviceName();
  try {
    registerBuildInfoMetric(info, service);
    registerReleaseMetric(release, service);
    const { result } = await recordBoot(dbKey, {
      service_name: service,
      color: process.env.SAF_COLOR?.trim() || null,
      build_ref: info?.buildRef ?? null,
      image: info?.image ?? null,
      input_hash: info?.inputHash ?? null,
      commit_root: info?.commits?.root ?? null,
      commit_saflib: info?.commits?.saflib ?? null,
      dirty: info?.dirty ?? null,
      built_at: parseDate(info?.builtAt),
      node_version: process.version,
      released_at: parseDate(release?.released_at),
      release_commit_root: release?.commits?.root ?? null,
      release_commit_saflib: release?.commits?.saflib ?? null,
      release_assets_hash: release?.assets_hash ?? null,
    });
    return result;
  } catch (e) {
    try {
      getSafReporters().log.warn("ops: could not record boot", { error: String(e) });
    } catch {
      // No reporters outside a SAF context (e.g. some tests); nothing to do.
    }
    return undefined;
  }
}

/**
 * Hand the release stamp's tickets to support, which marks the ones whose
 * fix this deploy shipped as deployed. Runs on every start (it's idempotent);
 * a failure only logs.
 */
export async function markReleasedTicketsDeployed(
  support: OpsSupportSource | undefined,
  release: ReleaseInfo | undefined = getReleaseInfo(),
): Promise<void> {
  const tickets = release?.tickets ?? [];
  if (!support || tickets.length === 0) return;
  try {
    await support.markDeployed(tickets);
  } catch (e) {
    try {
      getSafReporters().log.warn("ops: could not mark released tickets deployed", { error: String(e) });
    } catch {
      // No reporters outside a SAF context (e.g. some tests); nothing to do.
    }
  }
}
