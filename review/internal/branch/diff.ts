/**
 * Pair base and head candidates into review items: added, removed, changed
 * (contract, doc or visibility), plus cross-package moves.
 */
import type { Candidate } from "./side.ts";
import type { ReviewBehavior, ReviewItem, ReviewItemSide } from "#branch/types.ts";

function counts(list: Candidate[], key: (c: Candidate) => string): Map<string, number> {
  const m = new Map<string, number>();
  for (const c of list) m.set(key(c), (m.get(key(c)) ?? 0) + 1);
  return m;
}

/** Pair by `primary` where unique on both sides, then by `fallback`. */
export function pairCandidates(
  before: Candidate[],
  after: Candidate[],
): { pairs: Array<[Candidate, Candidate]>; removed: Candidate[]; added: Candidate[] } {
  const pairs: Array<[Candidate, Candidate]> = [];
  let restBefore = before;
  let restAfter = after;
  for (const key of [(c: Candidate) => c.primary, (c: Candidate) => c.fallback]) {
    const nb = counts(restBefore, key);
    const na = counts(restAfter, key);
    const afterByKey = new Map<string, Candidate>();
    for (const c of restAfter) if (na.get(key(c)) === 1) afterByKey.set(key(c), c);
    const matchedAfter = new Set<Candidate>();
    const nextBefore: Candidate[] = [];
    for (const b of restBefore) {
      const a = nb.get(key(b)) === 1 ? afterByKey.get(key(b)) : undefined;
      if (a) {
        pairs.push([b, a]);
        matchedAfter.add(a);
      } else {
        nextBefore.push(b);
      }
    }
    restBefore = nextBefore;
    restAfter = restAfter.filter((a) => !matchedAfter.has(a));
  }
  return { pairs, removed: restBefore, added: restAfter };
}

function idFor(c: Candidate, unique: boolean): string {
  return unique ? c.primary : c.fallback;
}

function whatChanged(b: ReviewItemSide, a: ReviewItemSide): string[] {
  const changed: string[] = [];
  if (b.title !== a.title || b.body !== a.body || b.kind !== a.kind) changed.push("contract");
  if ((b.doc ?? "") !== (a.doc ?? "")) changed.push("doc");
  if (b.entry_points.join(",") !== a.entry_points.join(",")) changed.push("visibility");
  return changed;
}

function behaviorsFor(
  originBefore: Candidate["origin"],
  originAfter: Candidate["origin"],
  testsBefore: Candidate[],
  testsAfter: Candidate[],
): ReviewBehavior[] | undefined {
  const covers = (t: Candidate, o: Candidate["origin"]) => !!o && t.subject?.file === o.file && t.subject?.name === o.name;
  const b = originBefore ? testsBefore.filter((t) => covers(t, originBefore)) : [];
  const a = originAfter ? testsAfter.filter((t) => covers(t, originAfter)) : [];
  if (!b.length && !a.length) return undefined;
  const beforeNames = new Set(b.map((t) => t.name));
  const afterNames = new Set(a.map((t) => t.name));
  const out: ReviewBehavior[] = [];
  for (const t of a) {
    out.push({ name: t.name, change: beforeNames.has(t.name) ? "unchanged" : "added", file_path: t.side.file_path!, line: t.side.line });
  }
  for (const t of b) {
    if (!afterNames.has(t.name)) out.push({ name: t.name, change: "removed", file_path: t.side.file_path!, line: t.side.line });
  }
  return out;
}

/** Items for one package that exists at both, either or one commit. */
export function diffPackage(package_name: string, before: Candidate[], after: Candidate[]): ReviewItem[] {
  const { pairs, removed, added } = pairCandidates(before, after);
  const primaryCountBefore = counts(before, (c) => c.primary);
  const primaryCountAfter = counts(after, (c) => c.primary);
  const unique = (c: Candidate) => (primaryCountBefore.get(c.primary) ?? 0) <= 1 && (primaryCountAfter.get(c.primary) ?? 0) <= 1;
  const testsBefore = before.filter((c) => c.kind === "test");
  const testsAfter = after.filter((c) => c.kind === "test");

  const items: ReviewItem[] = [];
  const base = (c: Candidate) => ({
    id: idFor(c, unique(c)),
    kind: c.kind,
    package_name,
    name: c.name,
    ...(c.parent ? { parent: c.parent } : {}),
  });

  for (const [b, a] of pairs) {
    const changed = whatChanged(b.side, a.side);
    if (!changed.length) continue;
    const behaviors = a.kind === "export" ? behaviorsFor(b.origin, a.origin, testsBefore, testsAfter) : undefined;
    items.push({
      ...base(a),
      // An export that became internal (or public) stays in the interface section.
      section: a.kind === "export" && b.section === "interface" ? "interface" : a.section,
      change: "changed",
      changed,
      before: b.side,
      after: a.side,
      ...(behaviors ? { behaviors } : {}),
    });
  }
  for (const a of added) {
    const behaviors = a.kind === "export" ? behaviorsFor(undefined, a.origin, testsBefore, testsAfter) : undefined;
    items.push({ ...base(a), section: a.section, change: "added", changed: [], before: null, after: a.side, ...(behaviors ? { behaviors } : {}) });
  }
  for (const b of removed) {
    const behaviors = b.kind === "export" ? behaviorsFor(b.origin, undefined, testsBefore, testsAfter) : undefined;
    items.push({ ...base(b), section: b.section, change: "removed", changed: [], before: b.side, after: null, ...(behaviors ? { behaviors } : {}) });
  }
  return items;
}

const MOVABLE = new Set(["export", "table", "schema", "route", "migration"]);

/** Exact match: same kind, name and contract. */
function exactKey(item: ReviewItem, side: ReviewItemSide): string {
  return [item.kind, item.name, side.kind, side.title, side.body].join("\0");
}

/** Loose match: same kind and name; the contract may have changed in the move. */
function nameKey(item: ReviewItem, side: ReviewItemSide): string {
  return [item.kind, item.name, side.kind].join("\0");
}

/**
 * A removal in one package and an addition in another of the same thing is
 * a move: first exact matches, then same kind and name with a changed
 * contract (`changed` says what). Only unambiguous pairs (one of each).
 * Both items become `moved`, pointing at each other's package.
 */
export function detectMoves(items: ReviewItem[]): void {
  for (const keyOf of [exactKey, nameKey]) {
    const removed = new Map<string, ReviewItem[]>();
    const added = new Map<string, ReviewItem[]>();
    for (const it of items) {
      if (!MOVABLE.has(it.kind)) continue;
      if (it.change === "removed" && it.before) {
        const k = keyOf(it, it.before);
        removed.set(k, [...(removed.get(k) ?? []), it]);
      } else if (it.change === "added" && it.after) {
        const k = keyOf(it, it.after);
        added.set(k, [...(added.get(k) ?? []), it]);
      }
    }
    for (const [k, adds] of added) {
      const rems = removed.get(k);
      if (adds.length !== 1 || rems?.length !== 1) continue;
      const to = adds[0]!;
      const from = rems[0]!;
      if (from.package_name === to.package_name) continue;
      const changed = whatChanged(from.before!, to.after!).filter((c) => c !== "visibility");
      to.change = "moved";
      to.moved_from = from.package_name;
      to.before = from.before;
      to.changed = changed;
      from.change = "moved";
      from.moved_to = to.package_name;
      from.after = to.after;
      from.changed = changed;
    }
  }
}
