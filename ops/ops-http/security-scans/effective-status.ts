import type {
  OpsSecurityScanAckEntity,
  OpsSecurityScanEntity,
  OpsSecurityScanStatus,
} from "@saflib/ops-db";

/** The fields of a report that its effective status depends on. */
export type ScanForEffectiveStatus = Pick<OpsSecurityScanEntity, "kind" | "target" | "status" | "findings" | "summary">;

/** Whether an acknowledgement covers findings with `rule` on this scan. */
function ackKey(kind: string, target: string, rule: string) {
  return `${kind}\u0000${target}\u0000${rule}`;
}

/**
 * Indexes acknowledgements in force for {@link effectiveScanStatus}. Pass
 * only acknowledgements that haven't lapsed (`listSecurityScanAcks` does).
 */
export function indexAcks(acks: Pick<OpsSecurityScanAckEntity, "kind" | "target" | "rule">[]): Set<string> {
  return new Set(acks.map((a) => ackKey(a.kind, a.target, a.rule)));
}

/** Whether a finding of this scan is acknowledged. */
export function isFindingAcknowledged(
  scan: Pick<OpsSecurityScanEntity, "kind" | "target">,
  finding: { rule?: string },
  acked: Set<string>,
): boolean {
  return finding.rule !== undefined && acked.has(ackKey(scan.kind, scan.target, finding.rule));
}

/**
 * A scan's status once acknowledged findings are set aside: the worst
 * `effect` among the rest. Falls back to the reported status when that
 * can't be worked out: findings without effects (reports from before they
 * existed), or a report cut off while findings with effects remained (the
 * reporter keeps those first, so a kept finding without one means none were
 * cut).
 */
export function effectiveScanStatus(scan: ScanForEffectiveStatus, acked: Set<string>): OpsSecurityScanStatus {
  const withEffect = scan.findings.filter((f) => f.effect);
  if (scan.status !== "pass" && withEffect.length === 0) return scan.status;
  const total = Object.values(scan.summary).reduce((a, b) => a + b, 0);
  const last = scan.findings.at(-1);
  if (total > scan.findings.length && last?.effect) return scan.status;
  const counting = withEffect.filter((f) => !isFindingAcknowledged(scan, f, acked));
  if (counting.some((f) => f.effect === "fail")) return "fail";
  if (counting.some((f) => f.effect === "warn")) return "warn";
  return "pass";
}
