/**
 * What the full-screen sheets for landing and deploying show. One of each for
 * the whole app, so any page can bring it up.
 */
import { ref } from "vue";
import type { Deployment, Landing } from "@saflib/dev-site-spec";

/** `idOf`: what one is the latest try at. `waitOf`: what it waits for a yes to; null when it doesn't. */
function makeSheet<Id extends object, Item extends Id>(idOf: (item: Id) => unknown[], waitOf: (item: Item) => unknown[] | null) {
  const id = (item: Id) => JSON.stringify(idOf(item));
  const wait = (item: Item) => (waitOf(item) ? JSON.stringify([...idOf(item), ...waitOf(item)!]) : null);
  /** The one that was asked for, which shows whatever it's doing. */
  const opened = ref<string | null>(null);
  /** Questions closed without an answer. They don't come up by themselves again; the next one does. */
  const closed = ref(new Set<string>());
  return {
    open: (item: Id) => void (opened.value = id(item)),
    /** Cancels nothing. */
    close: (item: Item) => {
      const waiting = wait(item);
      if (waiting) closed.value.add(waiting);
      opened.value = null;
    },
    /** The one that was opened, else the first that waits for an answer. */
    pick: (items: Item[]): Item | null =>
      items.find((item) => id(item) === opened.value) ??
      items.find((item) => {
        const waiting = wait(item);
        return waiting !== null && !closed.value.has(waiting);
      }) ??
      null,
  };
}

const landSheet = makeSheet<Pick<Landing, "repo" | "branch">, Landing>(
  ({ repo, branch }) => [repo, branch],
  ({ step }) => step && [step.action, step.commit],
);

const deploySheet = makeSheet<Pick<Deployment, "repo">, Deployment>(
  ({ repo }) => [repo],
  ({ status, comparison, plan }) => (status === "waiting" ? [comparison ? "compare" : "deploy", (comparison ?? plan)?.commit] : null),
);

/** Which landing the sheet shows, and opening and closing it. */
export const useLandSheet = () => landSheet;

/** Which deploy the sheet shows, and opening and closing it. */
export const useDeploySheet = () => deploySheet;
