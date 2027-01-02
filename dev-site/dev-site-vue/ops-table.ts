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

/** Products under the repository each is in, in the order that each repository's first comes. */
export function groupByRepo(products: OpsProduct[]): { repo: string; target: OpsProduct["target"]; saflib: OpsProduct["saflib"]; products: OpsProduct[] }[] {
  return [...Map.groupBy(products, ({ repo }) => repo)].map(([repo, all]) => ({ repo, target: all[0]!.target, saflib: all[0]!.saflib, products: all }));
}

/** How far a product's saflib is behind, short enough for a column: "22 commits, 12 days". Null when it isn't. */
export function saflibBehind({ behind, days_behind }: NonNullable<OpsProduct["saflib"]>): string | null {
  if (!behind) return null;
  const count = (n: number, what: string) => `${n} ${what}${n === 1 ? "" : "s"}`;
  return days_behind ? `${count(behind, "commit")}, ${count(days_behind, "day")}` : count(behind, "commit");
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

export type OpsPagePath = "health" | "alerts" | "issues" | "dependencies" | "scans" | "backups" | "logs" | "metrics";

/** The detail page for each digest tile that has one. A product's own tiles only have pages in its admin. */
const TILE_PAGES: Partial<Record<string, OpsPagePath>> = {
  health: "health",
  alerts: "alerts",
  issues: "issues",
  dependencies: "dependencies",
  "security-scans": "scans",
  backups: "backups",
  logs: "logs",
  metrics: "metrics",
  "slowest-endpoint": "metrics",
  "least-available-endpoint": "metrics",
};

/** Where a tile leads in the dev site; undefined when it has no page here. */
export function tilePage(productId: string, key: string): string | undefined {
  const page = TILE_PAGES[key];
  return page && `/ops/${productId}/${page}`;
}

/** Every tile's page, for a product's overview. */
export function tileLinks(productId: string): Partial<Record<string, string>> {
  return Object.fromEntries(Object.keys(TILE_PAGES).map((key) => [key, tilePage(productId, key)]));
}
