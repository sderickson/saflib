import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import type { MaybeRefOrGetter } from "vue";
import { computed, toValue } from "vue";
import createClient from "openapi-fetch";
import type {
  paths,
  DevSiteRequestBody,
  DevSiteResponseBody,
} from "@saflib/dev-site-spec";
import {
  TanstackError,
  handleClientMethod,
  createSafClient,
} from "@saflib/sdk";
import { pickScopeDocFile, summarizeScopeDoc } from "../scope-docs.ts";

/**
 * Create an openapi-fetch client for the dev-site API.
 *
 * - Pass a short subdomain (e.g. `"test"`) for the usual SAF `subdomain.host` client
 *   (component tests / MSW).
 * - Pass `""` for same-origin requests (SPA behind Vite proxy or Express static).
 */
export function createDevSiteClient(subdomain: string) {
  if (subdomain === "") {
    // Not a bare `""` — `openapi-fetch` builds requests via `new
    // Request()`, which (unlike browser `fetch`) can't resolve a bare
    // relative path (throws `Failed to parse URL`) under Node/undici,
    // including in tests. Same fix as `workflows-queries.ts`'s
    // `createWorkflowsClient`.
    const baseUrl =
      typeof document !== "undefined" ? document.location.origin : "";
    return createClient<paths>({
      baseUrl,
      credentials: "include",
      fetch: (request) => {
        const csrfToken = document.cookie
          .split("; ")
          .find((row) => row.startsWith("_csrf_token="))
          ?.split("=")[1];
        if (csrfToken) {
          request.headers.set("X-CSRF-Token", csrfToken);
        }
        const method = request.method.toUpperCase();
        if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
          request.headers.set("X-Requested-With", "XMLHttpRequest");
        }
        return fetch(request);
      },
    });
  }
  return createSafClient<paths>(subdomain);
}

export function useCommits(
  subdomain: string,
  params: MaybeRefOrGetter<{ cursor?: string; limit?: number }> = {},
) {
  const client = createDevSiteClient(subdomain);
  return useQuery<DevSiteResponseBody["listCommits"][200], TanstackError>({
    queryKey: ["dev-site", "commits", params],
    queryFn: () => {
      const p = toValue(params);
      return handleClientMethod(
        client.GET("/api/commits", {
          params: {
            query: {
              cursor: p.cursor,
              limit: p.limit,
            },
          },
        }),
      );
    },
  });
}

export function useCommit(subdomain: string, hash: MaybeRefOrGetter<string>) {
  const client = createDevSiteClient(subdomain);
  return useQuery<DevSiteResponseBody["getCommits"][200], TanstackError>({
    queryKey: ["dev-site", "commit", hash],
    enabled: () => Boolean(toValue(hash)),
    queryFn: () => {
      return handleClientMethod(
        client.GET("/api/commits/{hash}", {
          params: { path: { hash: toValue(hash) } },
        }),
      );
    },
  });
}

export function useCommitPackage(
  subdomain: string,
  hash: MaybeRefOrGetter<string>,
  package_name: MaybeRefOrGetter<string>,
  options: { allowMissing?: MaybeRefOrGetter<boolean> } = {},
) {
  const client = createDevSiteClient(subdomain);
  return useQuery<
    DevSiteResponseBody["getCommitPackage"][200] | null,
    TanstackError
  >({
    queryKey: ["dev-site", "commit-package", hash, package_name],
    enabled: () => Boolean(toValue(hash) && toValue(package_name)),
    queryFn: async () => {
      try {
        return await handleClientMethod(
          client.GET("/api/commits/{hash}/packages/{package_name}", {
            params: {
              path: {
                hash: toValue(hash),
                package_name: toValue(package_name),
              },
            },
          }),
        );
      } catch (err) {
        if (
          toValue(options.allowMissing) &&
          err instanceof TanstackError &&
          err.status === 404
        ) {
          return null;
        }
        throw err;
      }
    },
  });
}

/** The product's package graph at a commit (works for unanalyzed commits). */
export function usePackageGraph(
  subdomain: string,
  hash: MaybeRefOrGetter<string>,
) {
  const client = createDevSiteClient(subdomain);
  return useQuery<
    DevSiteResponseBody["getCommitPackageGraph"][200],
    TanstackError
  >({
    queryKey: ["dev-site", "package-graph", hash],
    enabled: () => Boolean(toValue(hash)),
    staleTime: Infinity,
    queryFn: () => {
      return handleClientMethod(
        client.GET("/api/commits/{hash}/package-graph", {
          params: { path: { hash: toValue(hash) } },
        }),
      );
    },
  });
}

export function useCommitDiff(
  subdomain: string,
  from_hash: MaybeRefOrGetter<string>,
  to_hash: MaybeRefOrGetter<string>,
) {
  const client = createDevSiteClient(subdomain);
  return useQuery<DevSiteResponseBody["diffCommits"][200], TanstackError>({
    queryKey: ["dev-site", "diff", from_hash, to_hash],
    enabled: () => Boolean(toValue(from_hash) && toValue(to_hash)),
    queryFn: () => {
      return handleClientMethod(
        client.GET("/api/commits/{hash}/diff/{other_hash}", {
          params: {
            path: {
              hash: toValue(from_hash),
              other_hash: toValue(to_hash),
            },
          },
        }),
      );
    },
  });
}

export function useCheckout(
  subdomain: string,
  compare_ref: MaybeRefOrGetter<string | undefined> = undefined,
  /** Report on this commit instead of HEAD (a run's `completion_hash`). */
  head_ref: MaybeRefOrGetter<string | undefined> = undefined,
) {
  const client = createDevSiteClient(subdomain);
  return useQuery<DevSiteResponseBody["getCheckout"][200], TanstackError>({
    queryKey: ["dev-site", "checkout", compare_ref, head_ref],
    queryFn: () => {
      const ref = toValue(compare_ref);
      const head = toValue(head_ref);
      return handleClientMethod(
        client.GET("/api/checkout", {
          params: {
            query: {
              ...(ref ? { compare_ref: ref } : {}),
              ...(head ? { head_ref: head } : {}),
            },
          },
        }),
      );
    },
  });
}

export function useRepoFiles(
  subdomain: string,
  params: MaybeRefOrGetter<{
    ref: string;
    prefix?: string;
    ext?: string | string[];
    content?: boolean;
  }>,
) {
  const client = createDevSiteClient(subdomain);
  return useQuery<DevSiteResponseBody["listRepoFiles"][200], TanstackError>({
    queryKey: ["dev-site", "repo-files", params],
    enabled: () => {
      const p = toValue(params);
      if (!p.ref) return false;
      if (p.content) return Boolean(p.prefix);
      return true;
    },
    queryFn: () => {
      const p = toValue(params);
      const ext = p.ext ? (Array.isArray(p.ext) ? p.ext : [p.ext]) : undefined;
      return handleClientMethod(
        client.GET("/api/repo/files", {
          params: {
            query: {
              ref: p.ref,
              prefix: p.prefix,
              ext,
              content: p.content || undefined,
            },
          },
        }),
      );
    },
  });
}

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

export function useRepoFile(
  subdomain: string,
  params: MaybeRefOrGetter<{ ref: string; path: string }>,
) {
  const client = createDevSiteClient(subdomain);
  return useQuery<DevSiteResponseBody["getRepoFile"][200], TanstackError>({
    queryKey: ["dev-site", "repo-file", params],
    enabled: () => {
      const p = toValue(params);
      return Boolean(p.ref && p.path);
    },
    queryFn: () => {
      const p = toValue(params);
      return handleClientMethod(
        client.GET("/api/repo/file", {
          params: {
            query: {
              ref: p.ref,
              path: p.path,
            },
          },
        }),
      );
    },
  });
}

export function useRepoDiff(
  subdomain: string,
  base: MaybeRefOrGetter<string>,
  head: MaybeRefOrGetter<string>,
  prefix: MaybeRefOrGetter<string | undefined>,
  repo: MaybeRefOrGetter<string | null | undefined> = null,
) {
  const client = createDevSiteClient(subdomain);
  return useQuery<DevSiteResponseBody["getRepoDiff"][200], TanstackError>({
    queryKey: ["dev-site", "repo-diff", base, head, prefix, repo],
    enabled: () => Boolean(toValue(base) && toValue(head)),
    queryFn: () => {
      const p = toValue(prefix)?.replace(/^\/+/, "").replace(/\/+$/, "");
      return handleClientMethod(
        client.GET("/api/repo/diff", {
          params: {
            query: {
              base: toValue(base),
              head: toValue(head),
              prefix: p || undefined,
              ...repoParam(repo),
            },
          },
        }),
      );
    },
  });
}

/** A review query's `repo` (a submodule's path), only when there is one. */
function repoParam(repo: MaybeRefOrGetter<string | null | undefined>): { repo?: string } {
  const r = toValue(repo);
  return r ? { repo: r } : {};
}

/** The branch review of `head` against its fork point with `base` (built on the server, cached per commit pair). */
export function useBranchReview(
  subdomain: string,
  base: MaybeRefOrGetter<string>,
  head: MaybeRefOrGetter<string>,
  repo: MaybeRefOrGetter<string | null> = null,
) {
  const client = createDevSiteClient(subdomain);
  return useQuery<DevSiteResponseBody["getBranchReview"][200], TanstackError>({
    queryKey: ["dev-site", "review", base, head, repo],
    staleTime: 30_000,
    queryFn: () =>
      handleClientMethod(
        client.GET("/api/review", { params: { query: { base: toValue(base), head: toValue(head), ...repoParam(repo) } } }),
      ),
  });
}

/** Every change item and changed file for one package in the branch review. */
export function useBranchReviewPackage(
  subdomain: string,
  base: MaybeRefOrGetter<string>,
  head: MaybeRefOrGetter<string>,
  packageName: MaybeRefOrGetter<string | null>,
  repo: MaybeRefOrGetter<string | null> = null,
) {
  const client = createDevSiteClient(subdomain);
  return useQuery<DevSiteResponseBody["getBranchReviewPackage"][200], TanstackError>({
    queryKey: ["dev-site", "review-package", base, head, packageName, repo],
    enabled: () => Boolean(toValue(packageName)),
    staleTime: 30_000,
    queryFn: () =>
      handleClientMethod(
        client.GET("/api/review/package", {
          params: { query: { base: toValue(base), head: toValue(head), package: toValue(packageName)!, ...repoParam(repo) } },
        }),
      ),
  });
}

/** The branch's narrative (overview + bundles), and commits no bundle claims. */
export function useReviewNarrative(
  subdomain: string,
  base: MaybeRefOrGetter<string>,
  head: MaybeRefOrGetter<string>,
  repo: MaybeRefOrGetter<string | null> = null,
) {
  const client = createDevSiteClient(subdomain);
  return useQuery<DevSiteResponseBody["getReviewNarrative"][200], TanstackError>({
    queryKey: ["dev-site", "review-narrative", base, head, repo],
    staleTime: 30_000,
    queryFn: () =>
      handleClientMethod(
        client.GET("/api/review/narrative", { params: { query: { base: toValue(base), head: toValue(head), ...repoParam(repo) } } }),
      ),
  });
}

/**
 * Save (or, with neither choice nor text, clear) the reviewer's answer to a
 * question in the narrative, then refresh the narrative.
 */
export function usePutReviewAnswer(subdomain: string) {
  const client = createDevSiteClient(subdomain);
  const queryClient = useQueryClient();
  return useMutation<DevSiteResponseBody["putReviewAnswer"][200], TanstackError, DevSiteRequestBody["putReviewAnswer"]>({
    mutationFn: (body) => handleClientMethod(client.PUT("/api/review/answers", { body })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["dev-site", "review-narrative"] }),
  });
}

/** Comment on a bundle of the narrative, then refresh the narrative. */
export function useCreateReviewComment(subdomain: string) {
  const client = createDevSiteClient(subdomain);
  const queryClient = useQueryClient();
  return useMutation<DevSiteResponseBody["createReviewComment"][200], TanstackError, DevSiteRequestBody["createReviewComment"]>({
    mutationFn: (body) => handleClientMethod(client.POST("/api/review/comments", { body })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["dev-site", "review-narrative"] }),
  });
}

/** Delete one of the reviewer's comments, then refresh the narrative. */
export function useDeleteReviewComment(subdomain: string) {
  const client = createDevSiteClient(subdomain);
  const queryClient = useQueryClient();
  return useMutation<
    DevSiteResponseBody["deleteReviewComment"][200],
    TanstackError,
    { id: string; head?: string; repo?: string | null }
  >({
    mutationFn: ({ id, head, repo }) =>
      handleClientMethod(
        client.DELETE("/api/review/comments/{id}", { params: { path: { id }, query: { ...(head ? { head } : {}), ...repoParam(repo) } } }),
      ),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["dev-site", "review-narrative"] }),
  });
}

/**
 * The branch review rendered as a PR description (what
 * `saf-dev-site review export` prints), fetched once when asked for.
 */
export function fetchReviewExport(subdomain: string, base: string, head: string, repo: string | null = null): Promise<string> {
  const client = createDevSiteClient(subdomain);
  return handleClientMethod(client.GET("/api/review/export", { params: { query: { base, head, ...repoParam(repo) } } })).then(
    (b) => b.markdown,
  );
}

/** Every change a bundle's commits made, and every file they touched (`unassigned` for commits in no bundle). */
export function useReviewBundleItems(
  subdomain: string,
  base: MaybeRefOrGetter<string>,
  head: MaybeRefOrGetter<string>,
  bundle: MaybeRefOrGetter<string | null>,
  repo: MaybeRefOrGetter<string | null> = null,
) {
  const client = createDevSiteClient(subdomain);
  return useQuery<DevSiteResponseBody["getReviewBundleItems"][200], TanstackError>({
    queryKey: ["dev-site", "review-bundle", base, head, bundle, repo],
    enabled: () => Boolean(toValue(bundle)),
    staleTime: 30_000,
    queryFn: () =>
      handleClientMethod(
        client.GET("/api/review/bundle", {
          params: { query: { base: toValue(base), head: toValue(head), bundle: toValue(bundle)!, ...repoParam(repo) } },
        }),
      ),
  });
}
