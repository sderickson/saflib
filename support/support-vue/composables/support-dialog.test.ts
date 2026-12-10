import { describe, it, expect } from "vitest";
import { useSupportDialog } from "./support-dialog.ts";

describe("useSupportDialog", () => {
  it("opens the one shared dialog with a prefill, wherever it's called", () => {
    const layout = useSupportDialog();
    const page = useSupportDialog();
    page.open({ subject: "Request a form" });
    expect(layout.isOpen.value).toBe(true);
    expect(layout.prefill.value).toEqual({ subject: "Request a form" });
    layout.isOpen.value = false;
  });
});
