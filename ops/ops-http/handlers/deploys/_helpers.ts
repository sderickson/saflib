import type { OpsBoot } from "@saflib/ops-db";
import type { OpsBootResponse } from "@saflib/ops-spec";

export const DAY_MS = 24 * 60 * 60 * 1000;

/** DB row → API shape. */
export function mapOpsBoot(row: OpsBoot): OpsBootResponse {
  return {
    ...row,
    started_at: row.started_at.toISOString(),
    built_at: row.built_at?.toISOString() ?? null,
    released_at: row.released_at?.toISOString() ?? null,
  };
}
