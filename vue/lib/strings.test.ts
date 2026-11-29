import { describe, expect, it } from "vitest";
import { createApp, defineComponent, h } from "vue";
import { createI18n } from "vue-i18n";
import { makeReverseTComposable } from "./strings.ts";

const lib = { lib_page: { title: "Backups", kept: "Kept {days} days" } };
const { useReverseT } = makeReverseTComposable(lib);

function render(messages: Record<string, unknown>, fn: (t: ReturnType<typeof useReverseT>["t"]) => string): string {
  let out = "";
  const app = createApp(
    defineComponent({
      setup() {
        const { t } = useReverseT();
        out = fn(t);
        return () => h("div");
      },
    }),
  );
  app.use(createI18n({ legacy: false, locale: "en", missingWarn: false, fallbackWarn: false, messages: { en: messages as Record<string, never> } }));
  app.mount(document.createElement("div"));
  return out;
}

describe("useReverseT", () => {
  it("translates through the app's messages when it registered the strings", () => {
    const fr = { lib_page: { title: "Sauvegardes", kept: "Conservées {days} jours" } };
    expect(render(fr, (t) => `${t(lib.lib_page.title)} · ${t(lib.lib_page.kept, { days: 14 })}`)).toBe("Sauvegardes · Conservées 14 jours");
  });

  it("shows the string itself (placeholders filled) when the app didn't register them", () => {
    expect(render({}, (t) => `${t(lib.lib_page.title)} · ${t(lib.lib_page.kept, { days: 14 })}`)).toBe("Backups · Kept 14 days");
  });
});
