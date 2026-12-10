import { onScopeDispose, ref, toValue, watch, type MaybeRefOrGetter, type Ref } from "vue";

/** Options for {@link useFetchedObjectUrl}. */
export interface FetchedObjectUrlOptions {
  /** Send cookies: `"include"` for a session-protected file, `"omit"` for a signed link. Default `"include"`. */
  credentials?: RequestCredentials;
}

/**
 * Fetches a file and gives it back as a `blob:` URL, for an image (or other
 * file) on the API's origin. The SPAs' CSP allows the API for `connect-src`
 * but not `img-src`, and allows `blob:`, so this shows API images without
 * widening any product's CSP. Refetches when `src` changes (null clears it),
 * ignores stale responses, and revokes each URL when it's replaced or the
 * component unmounts.
 */
export function useFetchedObjectUrl(
  src: MaybeRefOrGetter<string | null | undefined>,
  options: FetchedObjectUrlOptions = {},
): {
  /** The `blob:` URL once loaded; null while loading, after a failure, or with no `src`. */
  url: Ref<string | null>;
  /** Whether the last fetch failed (a non-2xx response or a network error). */
  failed: Ref<boolean>;
} {
  const url = ref<string | null>(null);
  const failed = ref(false);
  let current = 0;

  const set = (next: string | null) => {
    if (url.value) URL.revokeObjectURL(url.value);
    url.value = next;
  };

  watch(
    () => toValue(src),
    async (next) => {
      const request = ++current;
      failed.value = false;
      set(null);
      if (!next) return;
      try {
        const res = await fetch(next, { credentials: options.credentials ?? "include" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const blob = await res.blob();
        if (request === current) set(URL.createObjectURL(blob));
      } catch {
        if (request === current) failed.value = true;
      }
    },
    { immediate: true },
  );

  onScopeDispose(() => {
    current++;
    set(null);
  });

  return { url, failed };
}
