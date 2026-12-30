import { MutationCache, QueryClient } from "@tanstack/vue-query";
import type { Mutation } from "@tanstack/vue-query";
import createClient from "openapi-fetch";
import { getProtocol, getHost } from "@saflib/links";
import { TanstackError } from "./errors.ts";
import type { ClientResult } from "./types.ts";

const simpleIpv4Regex = /^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+:[0-9]+$/;

let apiSubdomain = "api";
let libraryApiSubdomains: Record<string, string> = {};

/**
 * Point every library SDK (users, jobs, cron, support, audit, ops, ...) at
 * the product's API host: `api` (`api.<domain>`) unless a product serves its
 * API elsewhere, e.g. `accounts` (`accounts.<domain>`) or a satellite's
 * `api.<name>` (`api.<name>.<owner domain>`), or `""` when the API is on the
 * page's own origin. Call once at startup, before
 * any page renders: library clients are made on first use and keep the host
 * they were made with. `createSpaMain` calls it for its `apiSubdomain` and
 * `libraryApiSubdomains` options.
 *
 * `libraries` sends one library's requests to another API, keyed by library
 * (e.g. `{ support: "accounts" }`, so several products that share sign-in keep
 * one support history in the product that answers it). It replaces any
 * earlier overrides.
 */
export const configureApiSubdomain = (
  subdomain: string,
  libraries: Record<string, string> = {},
) => {
  apiSubdomain = subdomain;
  libraryApiSubdomains = { ...libraries };
};

/**
 * The API subdomain a library SDK calls (see {@link configureApiSubdomain}):
 * the library's override if it has one, else the product API's, `api`
 * unless configured.
 */
export const getApiSubdomain = (library?: string) =>
  (library ? libraryApiSubdomains[library] : undefined) ?? apiSubdomain;

/**
 * The origin of a service on the current domain: `<subdomain>.<domain>`, or
 * the page's own origin for an empty subdomain.
 */
export const getBaseUrl = (serviceSubdomain: string) => {
  if (serviceSubdomain === "") {
    return typeof document !== "undefined"
      ? document.location.origin
      : "http://localhost:3000";
  }
  let protocol = "http";
  let host = "localhost:3000";
  if (typeof document !== "undefined") {
    protocol = getProtocol();
    host = getHost();
  }
  if (simpleIpv4Regex.test(host)) {
    return `${protocol}//${host}`;
  }
  return `${protocol}//${serviceSubdomain}.${host}`;
};

const UNRESOLVED_PATH_PARAM_RE = /\{[A-Za-z0-9_]+\}|%7B[A-Za-z0-9_]+%7D/i;

/** An `openapi-fetch` client on `baseUrl` that sends the CSRF headers and refuses unfilled path parameters. */
function createCsrfClient<Q extends {}>(baseUrl: string): ReturnType<typeof createClient<Q>> {
  const client = createClient<Q>({
    baseUrl,
    credentials: "include",
    fetch: (request) => {
      // this is little noop wrapper is required for msw to work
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

  // openapi-fetch leaves `{param}` in the URL when a path value is null/undefined.
  client.use({
    onRequest({ request }) {
      if (UNRESOLVED_PATH_PARAM_RE.test(request.url)) {
        throw new Error(
          `Unresolved OpenAPI path parameter in request URL: ${request.url}`,
        );
      }
      return request;
    },
  });

  return client;
}

/**
 * Given a "paths" openapi generated type and a subdomain, creates a typed `openapi-fetch` client which queries the given subdomain. Uses the current domain and protocol. Handles CSRF token injection, and works in tests.
 */
export const createSafClient = <Q extends {}>(
  serviceSubdomain: string,
): ReturnType<typeof createClient<Q>> => createCsrfClient<Q>(getBaseUrl(serviceSubdomain));

/**
 * A typed `openapi-fetch` client for an API served from the page's own
 * origin (an app that serves its SPA and API from one host, such as the dev
 * site). Uses the literal origin, not a bare relative path: `openapi-fetch`
 * builds a `new Request()`, which can't resolve one under Node/undici
 * (tests). Handles CSRF token injection like {@link createSafClient}.
 * `basePath` (e.g. `/api/shop`) is where the API is mounted, if not the root.
 */
export const createSameOriginClient = <Q extends {}>(basePath = ""): ReturnType<typeof createClient<Q>> =>
  createCsrfClient<Q>((typeof document !== "undefined" ? document.location.origin : "") + basePath);

/**
 * Set `meta: { [SILENCE_ERROR_SNACKBAR]: true }` on a mutation that renders its
 * own error (e.g. inline in a dialog) so the global error handler skips it.
 */
export const SILENCE_ERROR_SNACKBAR = "silenceErrorSnackbar" as const;

/** Options for {@link createTanstackQueryClient}. */
export interface CreateTanstackQueryClientOptions {
  /**
   * Called when any mutation fails, unless the mutation sets
   * `meta[SILENCE_ERROR_SNACKBAR]`. `createVueApp` uses this to show every
   * mutation error in the snackbar.
   */
  onMutationError?: (
    error: unknown,
    mutation: Mutation<unknown, unknown, unknown, unknown>,
  ) => void;
}

/**
 * Creates a Tanstack Query client with default timeout and retry settings. It has a staleTime of 10 seconds, so that requests made from different parts of the page during a page load don't trigger multiple requests. It also doesn't retry for status codes that are unlikely to be fixed by retrying, such as 401, 402, 403, 404, 500, and network errors.
 */
export const createTanstackQueryClient = (
  options: CreateTanstackQueryClientOptions = {},
) => {
  const { onMutationError } = options;
  return new QueryClient({
    mutationCache: new MutationCache({
      onError: (error, _variables, _context, mutation) => {
        if (mutation.meta?.[SILENCE_ERROR_SNACKBAR] === true) return;
        onMutationError?.(error, mutation);
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 1000 * 10,
        retry: (failureCount, error) => {
          if (error instanceof TanstackError) {
            switch (error.status) {
              case 401:
              case 402:
              case 403:
              case 404:
              case 422:
              case 500:
              case 0: // network error
                return false;
              default:
                return failureCount < 3;
            }
          }
          return failureCount < 3;
        },
      },
    },
  });
};

/**
 * Wrapper around an openapi-fetch client fetch method to handle errors and return the data in a way that is compatible with Tanstack Query.
 */
export const handleClientMethod = async <T>(
  request: Promise<ClientResult<T>>,
): Promise<T> => {
  let result: ClientResult<T>;
  try {
    result = await request;
  } catch (e) {
    throw new TanstackError(0, "Network error");
  }
  if (result.error !== undefined) {
    // Note: The error message is logged for development, but not propagated to the UI.
    // This is because UI should not render the untranslated error message, but instead
    // give the user a message based on the HTTP status or, if that's not sufficient,
    // the error code.
    const errorBody = result.error as Record<string, unknown>;
    const { code, message, status, ...fields } = errorBody;
    const extraFields = Object.fromEntries(
      Object.entries(fields).filter(([, value]) => value !== undefined),
    );
    throw new TanstackError(
      result.response.status,
      typeof code === "string" ? code : undefined,
      Object.keys(extraFields).length > 0 ? extraFields : undefined,
    );
  }
  if (result.data === undefined) {
    if (result.response.status === 204) {
      return undefined as T;
    }
    throw new TanstackError(result.response.status, "No data returned");
  }
  return result.data;
};
