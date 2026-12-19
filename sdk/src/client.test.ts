import { describe, expect, it, vi } from "vitest";
import {
  configureApiSubdomain,
  createTanstackQueryClient,
  getApiSubdomain,
  getBaseUrl,
  SILENCE_ERROR_SNACKBAR,
} from "./client.ts";
import { TanstackError } from "./errors.ts";

describe("createTanstackQueryClient", () => {
  it("reports failed mutations to onMutationError", async () => {
    const onMutationError = vi.fn();
    const client = createTanstackQueryClient({ onMutationError });
    const error = new TanstackError(400);
    const mutation = client.getMutationCache().build(client, {
      mutationFn: () => Promise.reject(error),
    });

    await expect(mutation.execute(undefined)).rejects.toBe(error);
    expect(onMutationError).toHaveBeenCalledWith(error, mutation);
  });

  it("skips mutations that silence the snackbar", async () => {
    const onMutationError = vi.fn();
    const client = createTanstackQueryClient({ onMutationError });
    const mutation = client.getMutationCache().build(client, {
      mutationFn: () => Promise.reject(new TanstackError(400)),
      meta: { [SILENCE_ERROR_SNACKBAR]: true },
    });

    await expect(mutation.execute(undefined)).rejects.toBeInstanceOf(
      TanstackError,
    );
    expect(onMutationError).not.toHaveBeenCalled();
  });
});

describe("configureApiSubdomain", () => {
  it("is api until a product configures it", () => {
    expect(getApiSubdomain()).toBe("api");
    configureApiSubdomain("api.notes");
    try {
      expect(getApiSubdomain()).toBe("api.notes");
    } finally {
      configureApiSubdomain("api");
    }
  });

  it("sends a library with an override to its own API", () => {
    configureApiSubdomain("api.notes", { support: "accounts" });
    try {
      expect(getApiSubdomain("support")).toBe("accounts");
      expect(getApiSubdomain("jobs")).toBe("api.notes");
      expect(getApiSubdomain()).toBe("api.notes");
    } finally {
      configureApiSubdomain("api");
    }
    expect(getApiSubdomain("support")).toBe("api");
  });
});

describe("getBaseUrl", () => {
  it("is the page's own origin for an empty subdomain", () => {
    expect(getBaseUrl("")).toBe(
      typeof document === "undefined"
        ? "http://localhost:3000"
        : document.location.origin,
    );
    expect(getBaseUrl("api")).toContain("//api.");
  });
});
