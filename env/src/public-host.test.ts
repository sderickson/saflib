import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { publicHost } from "./public-host.ts";

describe("publicHost", () => {
  beforeEach(() => vi.stubEnv("DOMAIN", "shop.docker.localhost"));
  afterEach(() => vi.unstubAllEnvs());

  it("adds the port a deployment is published on", () => {
    vi.stubEnv("PUBLIC_HTTP_PORT", "8140");
    expect(publicHost()).toBe("shop.docker.localhost:8140");
    expect(publicHost("blog.docker.localhost")).toBe("blog.docker.localhost:8140");
  });

  it.each([undefined, "", "80", "443"])("leaves out a default port (%s)", (port) => {
    vi.stubEnv("PUBLIC_HTTP_PORT", port);
    expect(publicHost()).toBe("shop.docker.localhost");
  });
});
