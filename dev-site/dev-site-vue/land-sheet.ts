/** Which landing the full-screen sheet shows. One for the whole app, so any page can bring it up. */
import { ref } from "vue";
import type { Landing } from "@saflib/dev-site-spec";

type Branch = Pick<Landing, "repo" | "branch">;

const same = (a: Branch, b: Branch) => a.repo === b.repo && a.branch === b.branch;
const stepKey = ({ repo, branch, step }: Landing) => JSON.stringify([repo, branch, step?.action, step?.commit]);

/** The one that was asked for, which shows whatever it's doing. */
const opened = ref<Branch | null>(null);
/** Steps closed without an answer. They don't come up by themselves again; the next step does. */
const closed = ref(new Set<string>());

/** What the sheet shows, and opening and closing it. Closing it cancels nothing. */
export function useLandSheet() {
  return {
    open: ({ repo, branch }: Branch) => void (opened.value = { repo, branch }),
    close: (landing: Landing) => {
      if (landing.step) closed.value.add(stepKey(landing));
      opened.value = null;
    },
    /** The landing that was opened, else the first that waits for an answer. */
    pick: (landings: Landing[]): Landing | null =>
      landings.find((l) => opened.value && same(l, opened.value)) ?? landings.find((l) => l.step && !closed.value.has(stepKey(l))) ?? null,
  };
}
