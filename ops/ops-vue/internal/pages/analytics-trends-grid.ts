/**
 * The Analytics → Trends grid: product events per day, one row per event, as
 * shaded cells (like a contribution graph). Counts come from the logs DB's
 * `product_event` table, so they are exact and every day has a value, and the
 * page works wherever the logs DB does (dev included), with or without
 * Prometheus.
 */

const DAY_MS = 86_400_000;

/** Shade levels a cell can take: 0 is no events, 4 is the row's busiest day. */
export const TREND_LEVELS = 4;

/** One event's row: its total over the range and its count on each day. */
export interface TrendRow {
  event: string;
  total: number;
  counts: number[];
}

/** Local midnight `days - 1` days before `now`: the first day the grid shows. */
export function trendsRangeStart(now: Date, days: number): Date {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (days - 1));
  return start;
}

/** Local midnight of each day the grid shows, oldest first. */
export function trendsDays(start: Date, days: number): Date[] {
  return Array.from({ length: days }, (_, i) => {
    const day = new Date(start);
    day.setDate(start.getDate() + i);
    return day;
  });
}

/**
 * SQL for the grid: one row per event (so the 1,000-row cap never bites),
 * with its total and `day:count` pairs, `day` counted from `start`. A day is
 * 24 hours from local midnight, so across a DST change a cell is an hour off.
 */
export function trendsGridSql(start: Date): string {
  const startMs = start.getTime();
  return `SELECT event, sum(n) AS total, group_concat(day || ':' || n) AS days
FROM (
  SELECT event, CAST((ts - ${startMs}) / ${DAY_MS} AS INTEGER) AS day, count(*) AS n
  FROM product_event
  WHERE ts >= ${startMs}
  GROUP BY event, day
)
GROUP BY event
ORDER BY total DESC, event`;
}

/** Rows from {@link trendsGridSql}'s result, with a count for every day (0 when none). */
export function parseTrendRows(columns: string[], rows: unknown[][], days: number): TrendRow[] {
  const at = (name: string) => columns.indexOf(name);
  const [eventAt, totalAt, daysAt] = [at("event"), at("total"), at("days")];
  return rows.map((row) => {
    const counts = new Array<number>(days).fill(0);
    for (const pair of String(row[daysAt] ?? "").split(",")) {
      const [day, n] = pair.split(":").map(Number);
      if (Number.isInteger(day) && day! >= 0 && day! < days) counts[day!] = n ?? 0;
    }
    return { event: String(row[eventAt] ?? "?"), total: Number(row[totalAt] ?? 0), counts };
  });
}

/**
 * A cell's shade, relative to its row's busiest day so a rare event's pattern
 * shows as clearly as a frequent one's. Square-root scaled, so a quiet day
 * next to a spike still shows; any event at all is at least level 1.
 */
export function trendLevel(count: number, rowMax: number): number {
  if (count <= 0 || rowMax <= 0) return 0;
  return Math.min(TREND_LEVELS, Math.max(1, Math.ceil(TREND_LEVELS * Math.sqrt(count / rowMax))));
}

/**
 * Which columns get a date label: every day in a week-long range, otherwise
 * each Monday, plus the first day unless a Monday's label follows within
 * three columns (where the two would overlap).
 */
export function isLabelledDay(day: Date, index: number, days: number): boolean {
  if (days <= 7) return true;
  if (index === 0) return ![0, 5, 6].includes(day.getDay());
  return day.getDay() === 1;
}
