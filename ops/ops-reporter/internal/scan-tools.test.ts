import { describe, expect, it } from "vitest";
import { imageName } from "./scan-tools.ts";

describe("imageName", () => {
  it("drops the tag or digest, keeping a registry port", () => {
    expect(imageName("prom/prometheus:v3.16.0")).toBe("prom/prometheus");
    expect(imageName("ghcr.io/acme/acme-monolith:latest")).toBe("ghcr.io/acme/acme-monolith");
    expect(imageName("busybox@sha256:abc")).toBe("busybox");
    expect(imageName("registry:5000/app:1.2@sha256:abc")).toBe("registry:5000/app");
    expect(imageName("registry:5000/app")).toBe("registry:5000/app");
    expect(imageName("busybox")).toBe("busybox");
  });
});
