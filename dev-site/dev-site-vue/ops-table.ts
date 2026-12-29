import type { OpsProduct } from "@saflib/dev-site-spec";

type Tile = OpsProduct["tiles"][number];

/** The table's columns, by the digest tile each one shows. */
export const OPS_COLUMNS = [
  { key: "health", label: "Health" },
  { key: "alerts", label: "Alerts" },
  { key: "issues", label: "Issues" },
  { key: "dependencies", label: "Dependencies" },
  { key: "security-scans", label: "Scans" },
  { key: "backups", label: "Backups" },
] as const;

export type OpsColumnKey = (typeof OPS_COLUMNS)[number]["key"];

/** What a product says about a column; undefined when it doesn't report it. */
export function columnTile(product: OpsProduct, key: OpsColumnKey): Tile | undefined {
  return product.tiles.find((tile) => tile.key === key);
}

/** What needs attention that no column shows: a product's own rows, logs, traffic. */
export function otherAttention(product: OpsProduct): OpsProduct["attention"] {
  const shown = new Set<string>(OPS_COLUMNS.map((c) => c.key));
  // The alerting heartbeat is part of the Alerts tile.
  return product.attention.filter((item) => !shown.has(item.key) && item.key !== "heartbeat");
}

/** "3 hours ago", in the largest unit that fits. */
export function timeAgo(iso: string, now: number): string {
  const seconds = Math.max(0, Math.round((now - Date.parse(iso)) / 1000));
  const units = [
    ["day", 86_400],
    ["hour", 3_600],
    ["minute", 60],
  ] as const;
  for (const [unit, size] of units) {
    const n = Math.floor(seconds / size);
    if (n > 0) return `${n} ${unit}${n === 1 ? "" : "s"} ago`;
  }
  return "just now";
}
