import { ref, type Ref } from "vue";

/** Text to start the dialog with, e.g. a subject for "Request a form". */
export interface SupportDialogPrefill {
  subject?: string;
  body?: string;
}

const isOpen = ref(false);
const prefill = ref<SupportDialogPrefill>({});

/**
 * The app's one support dialog, shared: the layout binds
 * `<SupportDialog v-model="isOpen" />` and anything else calls `open()`
 * (a "contact support" link in a page, an error alert) instead of linking
 * to a page. Pass a prefill to start the subject or message.
 */
export function useSupportDialog(): {
  /** Whether the dialog is open; bind it with `v-model`. */
  isOpen: Ref<boolean>;
  /** What the dialog starts with when it next opens; it takes and clears it. */
  prefill: Ref<SupportDialogPrefill>;
  /** Open the dialog, optionally with a subject or message to start from. */
  open: (start?: SupportDialogPrefill) => void;
} {
  return {
    isOpen,
    prefill,
    open(start = {}) {
      prefill.value = start;
      isOpen.value = true;
    },
  };
}
