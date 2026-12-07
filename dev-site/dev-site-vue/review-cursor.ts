/**
 * Keyboard review on the Review page's Features tab. One cursor walks the
 * cards in page order (each route card, each package's files), across
 * features and repositories:
 *
 * - `j` / `k`: next / previous card with anything unreviewed; `n` / `p`:
 *   next / previous card, reviewed or not; `J` / `K`: next / previous
 *   feature.
 * - `r`: mark the card reviewed and jump to the next card with anything
 *   unreviewed (on a card already reviewed, unmark it and stay). In an open
 *   diff, the same for the file, then the next unreviewed file in the card.
 * - `u`: undo the last `r`.
 * - `o` / `Enter`: open the card's first unreviewed file full screen;
 *   `]` / `[`: next / previous file in the card; `Esc` closes.
 * - `c`: write a comment on the card's feature. `?`: list the keys.
 *
 * Cards register themselves ({@link useCursorTarget}); the page provides
 * the cursor ({@link createReviewCursor}) and sends it key presses. The
 * current card is kept in the URL's hash, so a reload keeps the place.
 */
import { inject, nextTick, onBeforeUnmount, onMounted, ref, watch, type InjectionKey, type Ref } from "vue";

/** One card the cursor can rest on. */
export interface CursorTarget {
  id: string;
  el: () => HTMLElement | null;
  /** Each of its files' reviewed state, in order. */
  reviewed: () => boolean[];
  mark: (index: number, on: boolean) => void;
  /** The file whose diff is open, or null. */
  openIndex: () => number | null;
  /** Opens one file's diff (closing any other), or closes it (null). */
  setOpen: (index: number | null) => void;
}

/** What the navigation needs to know about each card, in page order. */
export interface CursorSlot {
  id: string;
  /** Cards of one feature share this (compared by identity). */
  bundle: unknown;
  /** Whether every file in it is reviewed. */
  done: boolean;
}

/** The card `dir` steps from the current one (the first or last when there's none); null when there are no cards. */
export function step(slots: CursorSlot[], currentId: string | null, dir: 1 | -1): string | null {
  if (!slots.length) return null;
  const i = slots.findIndex((s) => s.id === currentId);
  if (i === -1) return (dir === 1 ? slots[0] : slots[slots.length - 1])!.id;
  return slots[Math.min(slots.length - 1, Math.max(0, i + dir))]!.id;
}

/** The next (or previous) card with anything unreviewed; null when there's none that way. With no current card, from the start (or end). */
export function stepUnreviewed(slots: CursorSlot[], currentId: string | null, dir: 1 | -1): string | null {
  const i = slots.findIndex((s) => s.id === currentId);
  const from = i === -1 ? (dir === 1 ? -1 : slots.length) : i;
  for (let j = from + dir; j >= 0 && j < slots.length; j += dir) if (!slots[j]!.done) return slots[j]!.id;
  return null;
}

/** The first card of the next feature, or of the previous one (the current feature's first, when it's the first). */
export function stepBundle(slots: CursorSlot[], currentId: string | null, dir: 1 | -1): string | null {
  if (!slots.length) return null;
  const i = slots.findIndex((s) => s.id === currentId);
  if (i === -1) return slots[0]!.id;
  const bundle = slots[i]!.bundle;
  if (dir === 1) return slots.find((s, j) => j > i && s.bundle !== bundle)?.id ?? slots[i]!.id;
  let start = i;
  while (start > 0 && slots[start - 1]!.bundle === bundle) start--;
  if (start === 0) return slots[0]!.id;
  const previous = slots[start - 1]!.bundle;
  let first = start - 1;
  while (first > 0 && slots[first - 1]!.bundle === previous) first--;
  return slots[first]!.id;
}

/** The next card after the current one with anything unreviewed, wrapping around; null when every other card is done. */
export function nextUnreviewed(slots: CursorSlot[], currentId: string | null): string | null {
  const i = slots.findIndex((s) => s.id === currentId);
  for (let k = 1; k <= slots.length; k++) {
    const s = slots[(i + k + slots.length) % slots.length]!;
    if (s.id !== currentId && !s.done) return s.id;
  }
  return null;
}

/** The next unreviewed file after `from` in a card, wrapping; null when the rest are reviewed. */
export function nextUnreviewedFile(reviewed: boolean[], from: number): number | null {
  for (let k = 1; k < reviewed.length; k++) {
    const j = (from + k) % reviewed.length;
    if (!reviewed[j]) return j;
  }
  return null;
}

/** The keys, for the `?` list. */
export const REVIEW_KEYS: Array<[string, string]> = [
  ["j / k", "Next / previous card with anything unreviewed"],
  ["n / p", "Next / previous card, reviewed or not"],
  ["J / K", "Next / previous feature"],
  ["r", "Mark the card reviewed and go to the next unreviewed one (unmarks a reviewed card)"],
  ["u", "Undo the last mark"],
  ["o / Enter", "Open the card's first unreviewed file"],
  ["] / [", "In a file: next / previous file in the card"],
  ["r (in a file)", "Mark the file reviewed and go to the next unreviewed file"],
  ["Esc", "Close the file"],
  ["c", "Comment on the card's feature"],
  ["?", "Show these keys"],
];

export interface ReviewCursor {
  register: (target: CursorTarget) => () => void;
  currentId: Ref<string | null>;
  helpOpen: Ref<boolean>;
  /** Handles a key press; true when it was one of the cursor's. */
  onKey: (e: KeyboardEvent) => boolean;
}

export const REVIEW_CURSOR_KEY: InjectionKey<ReviewCursor> = Symbol("review-cursor");

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

/**
 * Scrolls `el`'s top to just below the top of the area that scrolls it.
 * That area's top padding is what fixed bars over it take up (the app bar
 * sits over the dev site's main area), and it's also where sticky headers
 * stop, so the card's own header lands in place, over nothing.
 */
function scrollToTop(el: HTMLElement) {
  let scroller = el.parentElement;
  while (scroller && !/(auto|scroll)/.test(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement;
  if (!scroller) return el.scrollIntoView?.({ block: "start", behavior: "smooth" });
  const padding = parseFloat(getComputedStyle(scroller).paddingTop) || 0;
  const offset = el.getBoundingClientRect().top - scroller.getBoundingClientRect().top - padding - 8;
  scroller.scrollTo?.({ top: scroller.scrollTop + offset, behavior: "smooth" });
}

function hashId(): string | null {
  const h = (typeof location === "undefined" ? "" : (location.hash ?? "")).slice(1);
  return h ? decodeURIComponent(h) : null;
}

export function createReviewCursor(): ReviewCursor {
  const targets = new Map<string, CursorTarget>();
  const currentId = ref<string | null>(null);
  const helpOpen = ref(false);
  const undo: Array<{ id: string; prior: boolean[]; cursor: string | null }> = [];
  const pendingHash = hashId();

  const ordered = (): CursorTarget[] =>
    [...targets.values()]
      .filter((t) => t.el())
      .sort((a, b) => (a.el()!.compareDocumentPosition(b.el()!) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  const slots = (): CursorSlot[] =>
    ordered().map((t) => ({ id: t.id, bundle: t.el()!.closest("[data-bundle]"), done: t.reviewed().every(Boolean) }));
  const current = () => (currentId.value ? (targets.get(currentId.value) ?? null) : null);

  function go(id: string | null) {
    if (!id) return;
    currentId.value = id;
    if (typeof history !== "undefined" && typeof location !== "undefined" && location.pathname !== undefined) {
      history.replaceState(history.state, "", `#${encodeURIComponent(id)}`);
    }
    void nextTick(() => {
      const el = targets.get(id)?.el();
      if (el) scrollToTop(el);
    });
  }

  function remember(t: CursorTarget) {
    undo.push({ id: t.id, prior: t.reviewed(), cursor: currentId.value });
    if (undo.length > 100) undo.shift();
  }

  function markCard(t: CursorTarget) {
    const states = t.reviewed();
    remember(t);
    const done = states.every(Boolean);
    states.forEach((_, i) => t.mark(i, !done));
    if (!done) go(nextUnreviewed(slots(), t.id));
  }

  function markFile(t: CursorTarget, open: number) {
    const states = t.reviewed();
    remember(t);
    if (states[open]) return t.mark(open, false);
    t.mark(open, true);
    const next = nextUnreviewedFile(states, open);
    if (next !== null) return t.setOpen(next);
    t.setOpen(null);
    go(nextUnreviewed(slots(), t.id));
  }

  function onKey(e: KeyboardEvent): boolean {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) return false;
    if (!targets.size) return false;
    const t = current();
    const open = t?.openIndex() ?? null;
    switch (e.key) {
      case "?":
        helpOpen.value = !helpOpen.value;
        return true;
      case "j":
      case "k":
        if (open !== null) return false;
        go(stepUnreviewed(slots(), currentId.value, e.key === "j" ? 1 : -1));
        return true;
      case "n":
      case "p":
        if (open !== null) return false;
        go(step(slots(), currentId.value, e.key === "n" ? 1 : -1));
        return true;
      case "J":
      case "K":
        if (open !== null) return false;
        go(stepBundle(slots(), currentId.value, e.key === "J" ? 1 : -1));
        return true;
      case "r":
        if (!t) return false;
        if (open === null) markCard(t);
        else markFile(t, open);
        return true;
      case "u": {
        const last = undo.pop();
        const target = last && targets.get(last.id);
        if (!last || !target) return false;
        last.prior.forEach((on, i) => target.mark(i, on));
        go(last.id);
        return true;
      }
      case "o":
      case "Enter": {
        if (!t || open !== null) return false;
        if (e.key === "Enter" && e.target instanceof HTMLElement && e.target.closest("button, a")) return false;
        const states = t.reviewed();
        if (!states.length) return false;
        t.setOpen(Math.max(0, states.indexOf(false)));
        return true;
      }
      case "]":
      case "[":
        if (!t || open === null) return false;
        t.setOpen(Math.min(t.reviewed().length - 1, Math.max(0, open + (e.key === "]" ? 1 : -1))));
        return true;
      case "c": {
        const box = t?.el()?.closest("[data-bundle]")?.querySelector("textarea");
        if (!box) return false;
        box.focus();
        return true;
      }
      default:
        return false;
    }
  }

  function register(target: CursorTarget): () => void {
    targets.set(target.id, target);
    if (!currentId.value && target.id === pendingHash) go(target.id);
    return () => {
      if (targets.get(target.id) === target) targets.delete(target.id);
    };
  }

  return { register, currentId, helpOpen, onKey };
}

/** What a card needs from each of its file rows (ReviewFileRow exposes its diff's open state). */
export interface FileRowHandle {
  open: boolean;
}

/** A card's cursor target, from its root element, its file rows and their entries. */
export function fileRowsTarget<E>(
  root: Ref<HTMLElement | null>,
  rows: Ref<Array<FileRowHandle | null>>,
  entries: () => E[],
  isReviewed: (e: E) => boolean,
  setReviewed: (e: E, on: boolean) => void,
): Omit<CursorTarget, "id"> {
  return {
    el: () => root.value,
    reviewed: () => entries().map(isReviewed),
    mark: (i, on) => {
      const e = entries()[i];
      if (e) setReviewed(e, on);
    },
    openIndex: () => {
      const i = rows.value.findIndex((r) => r?.open);
      return i === -1 ? null : i;
    },
    setOpen: (index) => {
      rows.value.forEach((r, i) => {
        if (r) r.open = i === index;
      });
    },
  };
}

/**
 * Registers a card with the page's cursor (when there is one) for as long
 * as it's mounted, and says whether the cursor is on it.
 */
export function useCursorTarget(id: () => string, target: Omit<CursorTarget, "id">): { isCurrent: () => boolean } {
  const cursor = inject(REVIEW_CURSOR_KEY, null);
  if (!cursor) return { isCurrent: () => false };
  let unregister: (() => void) | null = null;
  const attach = () => {
    unregister?.();
    unregister = cursor.register({ id: id(), ...target });
  };
  onMounted(attach);
  watch(id, () => unregister && attach());
  onBeforeUnmount(() => unregister?.());
  return { isCurrent: () => cursor.currentId.value === id() };
}
