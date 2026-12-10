import { describe, it, expect, beforeEach, afterEach } from "vitest";
import {
  configureGcsClient,
  getStorage,
  resetGcsClientForTests,
} from "./client.ts";

// Checks the real client (no vi.mock: tests share modules across files, so a
// mocked dependency doesn't reliably reach a module another file loaded first).
// Constructing a Storage makes no network calls.
const credentialsOf = (storage: ReturnType<typeof getStorage>) =>
  (storage as unknown as { storageTransport: { authClient: { jsonContent: unknown } } }).storageTransport.authClient
    .jsonContent;

describe("gcs client configuration", () => {
  beforeEach(() => {
    resetGcsClientForTests();
  });

  afterEach(() => {
    resetGcsClientForTests();
  });

  it("uses Application Default Credentials when not configured", () => {
    const storage = getStorage();
    expect(credentialsOf(storage)).toBeFalsy();
    expect(getStorage()).toBe(storage);
  });

  it("applies credentials from configureGcsClient", () => {
    const credentials = {
      client_email: "sa@example.iam.gserviceaccount.com",
      private_key:
        "-----BEGIN PRIVATE KEY-----\nABC\n-----END PRIVATE KEY-----\n",
    };
    const before = getStorage();
    configureGcsClient({
      projectId: "weighty-pine-20",
      credentials,
    });
    const storage = getStorage();
    expect(storage).not.toBe(before);
    expect(storage.projectId).toBe("weighty-pine-20");
    expect(credentialsOf(storage)).toEqual(credentials);
  });
});
