import { ref } from "vue";
import type { ReviewedBranch } from "@saflib/dev-site-spec";

const STORAGE_KEY = "saf-dev-site:hidden-branches";

/** Branches taken off the Jobs page, each until it has new commits. Kept in this browser. */
export function useHiddenBranches() {
  const hidden = ref<Record<string, string>>(read());
  return {
    isHidden: ({ id, head }: ReviewedBranch) => hidden.value[id] === head,
    hide: ({ id, head }: ReviewedBranch) => {
      hidden.value = { ...hidden.value, [id]: head };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(hidden.value));
    },
  };
}

function read(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
  } catch {
    return {};
  }
}
