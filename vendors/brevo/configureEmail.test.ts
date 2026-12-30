import { describe, it, expect, vi, beforeEach } from "vitest";
import { getSafReporters } from "@saflib/node";
import type { SecretStore } from "@saflib/secret-store";
import { configureEmail } from "./configureEmail.ts";

// Under test, every caller gets the same default reporters.
const { log } = getSafReporters();

function storeWith(result: string | undefined): SecretStore {
  return { getSecretByName: async () => ({ result }) } as unknown as SecretStore;
}

describe("configureEmail", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(log, "info");
    vi.spyOn(log, "warn");
  });

  it("says a key is set and live, without any part of it", async () => {
    const key = "xkeysib-0123456789abcdef-SECRET";
    await configureEmail(storeWith(key));
    expect(log.info).toHaveBeenCalledWith(
      "[email] Brevo email client ready: API key set, live mode",
    );
    const logged = JSON.stringify([
      vi.mocked(log.info).mock.calls,
      vi.mocked(log.warn).mock.calls,
    ]);
    expect(logged).not.toContain(key.slice(0, 4));
  });

  it.each([
    ["mock", "set"],
    [undefined, "not set"],
    ["  ", "not set"],
  ])("is in mock mode for %j", async (value, keySet) => {
    await configureEmail(storeWith(value));
    expect(log.info).toHaveBeenCalledWith(
      `[email] Brevo email client ready: API key ${keySet}, mock mode`,
    );
  });
});
