/**
 * The reviewer's "reviewed" marks on files, kept in this browser
 * (localStorage): each records the file's content when marked, so it lapses
 * once the file changes again.
 */
import { reactive } from "vue";

const marks = reactive<Record<string, string>>({});
const loaded = new Set<string>();

function load(key: string): string | undefined {
  if (!loaded.has(key)) {
    loaded.add(key);
    const v = typeof localStorage === "undefined" ? null : localStorage.getItem(key);
    if (v !== null) marks[key] = v;
  }
  return marks[key];
}

/** Read and set marks (keys and values from `reviewMarkKey` and `reviewMarkValue`). */
export function useReviewMarks() {
  return {
    isReviewed: (key: string, value: string) => load(key) === value,
    setReviewed(key: string, value: string | null) {
      loaded.add(key);
      if (value === null) {
        delete marks[key];
        localStorage.removeItem(key);
      } else {
        marks[key] = value;
        localStorage.setItem(key, value);
      }
    },
  };
}

/** Forgets every mark, in memory and in localStorage. */
export function resetReviewMarksForTests(): void {
  for (const key of loaded) delete marks[key];
  loaded.clear();
  localStorage.clear();
}
