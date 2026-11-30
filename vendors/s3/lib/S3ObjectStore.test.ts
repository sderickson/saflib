import { describe, it, expect } from "vitest";
import { S3ObjectStore } from "./S3ObjectStore.ts";

describe("S3ObjectStore", () => {
  it("should return a greeting message", () => {
    const result = S3ObjectStore();
    expect(result).toBe("Hello from S3ObjectStore!");
  });
});
