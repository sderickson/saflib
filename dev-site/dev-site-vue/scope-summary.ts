import type { MaybeRefOrGetter } from "vue";
import { computed, toValue } from "vue";
import { useRepoFiles } from "@saflib/dev-site-sdk/requests/repo/files";
import { pickScopeDocFile, summarizeScopeDoc } from "./scope-docs.ts";

/**
 * One prefix list (with contents) → README / leading JSDoc for the Spec header.
 */
export function useScopeSummary(
  subdomain: string,
  params: MaybeRefOrGetter<{ ref: string; prefix: string }>,
) {
  const filesQuery = useRepoFiles(subdomain, () => {
    const p = toValue(params);
    return { ref: p.ref, prefix: p.prefix, content: true };
  });
  const summary = computed(() => {
    const prefix = toValue(params).prefix;
    const files = filesQuery.data.value?.files ?? [];
    return summarizeScopeDoc(pickScopeDocFile(files, prefix));
  });
  return { summary, isLoading: filesQuery.isLoading };
}
