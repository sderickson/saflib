import { describe, expect, it } from "vitest";
import { ref } from "vue";
import { fileRowsTarget, nextUnreviewed, nextUnreviewedFile, step, stepBundle, stepUnreviewed, type CursorSlot } from "./review-cursor.ts";

const slots: CursorSlot[] = [
  { id: "a1", bundle: "a", done: true },
  { id: "a2", bundle: "a", done: false },
  { id: "b1", bundle: "b", done: true },
  { id: "c1", bundle: "c", done: false },
  { id: "c2", bundle: "c", done: true },
];

describe("step", () => {
  it("moves one card, stopping at the ends, and starts at the first or last", () => {
    expect(step(slots, "a2", 1)).toBe("b1");
    expect(step(slots, "c2", 1)).toBe("c2");
    expect(step(slots, "a1", -1)).toBe("a1");
    expect(step(slots, null, 1)).toBe("a1");
    expect(step(slots, null, -1)).toBe("c2");
    expect(step([], null, 1)).toBeNull();
  });
});

describe("stepUnreviewed", () => {
  it("skips reviewed cards, and stays put past the last unreviewed one", () => {
    expect(stepUnreviewed(slots, "a2", 1)).toBe("c1");
    expect(stepUnreviewed(slots, "c1", -1)).toBe("a2");
    expect(stepUnreviewed(slots, "c1", 1)).toBeNull();
    expect(stepUnreviewed(slots, null, 1)).toBe("a2");
    expect(stepUnreviewed(slots, null, -1)).toBe("c1");
  });
});

describe("stepBundle", () => {
  it("goes to the next feature's first card, or the previous feature's", () => {
    expect(stepBundle(slots, "a1", 1)).toBe("b1");
    expect(stepBundle(slots, "b1", 1)).toBe("c1");
    expect(stepBundle(slots, "c2", 1)).toBe("c2");
    expect(stepBundle(slots, "c2", -1)).toBe("b1");
    expect(stepBundle(slots, "b1", -1)).toBe("a1");
    expect(stepBundle(slots, "a2", -1)).toBe("a1");
  });
});

describe("nextUnreviewed", () => {
  it("finds the next card with anything unreviewed, wrapping around", () => {
    expect(nextUnreviewed(slots, "a2")).toBe("c1");
    expect(nextUnreviewed(slots, "c1")).toBe("a2");
    expect(nextUnreviewed(slots.map((s) => ({ ...s, done: true })), "a1")).toBeNull();
  });
});

describe("nextUnreviewedFile", () => {
  it("finds the next unreviewed file in a card, wrapping", () => {
    expect(nextUnreviewedFile([false, true, false], 0)).toBe(2);
    expect(nextUnreviewedFile([false, true, true], 2)).toBe(0);
    expect(nextUnreviewedFile([true, false], 1)).toBeNull();
  });
});

describe("fileRowsTarget", () => {
  it("reads and marks a card's files, and opens one diff at a time", () => {
    const marks = new Map<string, boolean>();
    const rows = ref([{ open: false }, { open: false }]);
    const t = fileRowsTarget(ref(null), rows, () => ["x", "y"], (e) => !!marks.get(e), (e, on) => marks.set(e, on));
    t.mark(1, true);
    expect(t.reviewed()).toEqual([false, true]);
    expect(t.openIndex()).toBeNull();
    t.setOpen(0);
    expect(t.openIndex()).toBe(0);
    t.setOpen(1);
    expect(rows.value.map((r) => r.open)).toEqual([false, true]);
    t.setOpen(null);
    expect(t.openIndex()).toBeNull();
  });
});
