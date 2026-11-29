import { useI18n } from "vue-i18n";

const makeStringToKeyMap = (
  strings: I18nMessages,
  acc: Map<string | object, string> = new Map(),
  prefix: string = "",
) => {
  return Object.entries(strings).reduce((acc, [key, value]) => {
    if (typeof value === "string") {
      // Need to think about this more.
      // On the one hand, it's repetitive to use the same string in multiple places.
      // On the other hand, it's harder to find the string you want for the component.
      // For now, ignore duplicate values.
      // if (acc.get(value) && process.env.NODE_ENV !== "test") {
      //   console.warn(
      //     `Duplicate string entries for "${value}" in ${prefix + key} and ${acc.get(value)}`,
      //   );
      // }
      acc.set(value, prefix + key);
    } else if (Array.isArray(value)) {
      acc.set(value, prefix + key);
      for (const i in value) {
        if (typeof value[i] === "string") {
          acc.set(value[i], prefix + key + "." + i);
        } else {
          acc = makeStringToKeyMap(value[i], acc, prefix + key + ".");
        }
      }
    } else if (typeof value === "object") {
      acc.set(value, prefix + key);
      acc = makeStringToKeyMap(value, acc, prefix + key + ".");
    }
    return acc;
  }, acc);
};

/**
 * Generic interface for vue-i18n translation objects supported by SAF.
 */
export interface I18nMessages {
  [key: string]: string | string[] | I18nMessages | Array<I18nMessages>;
}

/**
 * Interface for flat vue-i18n objects, where each key is a string. Used most commonly for strings which are shared for a single HTML element.
 */
export interface I18NObject {
  [key: string]: string;
}

/**
 * Creates an alternative to Vue I18n's $t function, which takes the English text instead of a key. This is mainly so TypeScript enforces that keys are translated to strings.
 *
 * For strings with placeholders, use vue-i18n message syntax (`{name}` in the English string) and call `t(englishString, { name: value })`. Do not use Mustache-style double-brace placeholders inside messages passed to `t` — invalid for the message compiler (often only fails in production builds).
 */
export const makeReverseTComposable = (strings: I18nMessages) => {
  const stringToKeyMap = makeStringToKeyMap(strings);
  return {
    stringToKeyMap,
    useReverseT: () => {
      const { t, te } = useI18n();
      const lookupTKey = (s: string) => {
        return stringToKeyMap.get(s) ?? s;
      };
      /** `{name}` placeholders filled in, for strings with no message (see below). */
      const fill = (s: string, values?: Record<string, unknown>) =>
        values ? s.replace(/\{(\w+)\}/g, (m, k: string) => (k in values ? String(values[k]) : m)) : s;
      // Function overloads to preserve input type
      function wrappedT(s: string): string;
      function wrappedT(s: string, values: Record<string, unknown>): string;
      function wrappedT(s: I18NObject): I18NObject;
      function wrappedT(
        s: string | I18NObject,
        values?: Record<string, unknown>,
      ): string | I18NObject {
        if (typeof s === "string") {
          const key = stringToKeyMap.get(s);
          // Not a known string, or the app didn't register this package's
          // strings (a library component in an SPA that doesn't spread them):
          // show the string itself rather than its key.
          if (!key || !te(key)) return fill(s, values);
          return values !== undefined
            ? (t(key, values) as string)
            : (t(key) as string);
        }
        return tObject(s);
      }
      const tObject = (o: I18NObject): I18NObject => {
        return Object.fromEntries(
          Object.entries(o).map(([key, value]) => {
            const k = stringToKeyMap.get(value);
            return [key, k && te(k) ? t(k) : value];
          }),
        );
      };
      return {
        t: wrappedT,
        lookupTKey,
      };
    },
  };
};
