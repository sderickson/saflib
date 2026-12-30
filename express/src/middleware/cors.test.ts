import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clientOrigins } from "./cors.ts";

describe("clientOrigins", () => {
  beforeEach(() => {
    vi.stubEnv("PROTOCOL", "http");
    vi.stubEnv("DOMAIN", "shop.docker.localhost");
    vi.stubEnv("CLIENT_SUBDOMAINS", ",app");
  });
  afterEach(() => vi.unstubAllEnvs());

  it("has the port the deployment is published on, as browsers send it", () => {
    vi.stubEnv("PUBLIC_HTTP_PORT", "8140");
    expect(clientOrigins()).toEqual(["http://shop.docker.localhost:8140", "http://app.shop.docker.localhost:8140"]);
  });

  it("has no port when it's the default", () => {
    vi.stubEnv("PUBLIC_HTTP_PORT", undefined);
    expect(clientOrigins()).toEqual(["http://shop.docker.localhost", "http://app.shop.docker.localhost"]);
  });
});
