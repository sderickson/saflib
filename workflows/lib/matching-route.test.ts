import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { requireMatchingRoute, siblingSpecDir } from "./matching-route.ts";

function feature(): string {
  const root = mkdtempSync(path.join(tmpdir(), "matching-route-"));
  for (const pkg of ["notes-spec", "notes-sdk", "notes-http"]) {
    mkdirSync(path.join(root, pkg), { recursive: true });
    writeFileSync(path.join(root, pkg, "package.json"), "{}");
  }
  mkdirSync(path.join(root, "notes-spec", "routes", "notes"), { recursive: true });
  writeFileSync(path.join(root, "notes-spec", "routes", "notes", "list.yaml"), "");
  writeFileSync(path.join(root, "notes-spec", "routes", "notes", "get.yaml"), "");
  return root;
}

describe("requireMatchingRoute", () => {
  it("finds the spec beside -sdk and -http packages", () => {
    const root = feature();
    expect(siblingSpecDir(path.join(root, "notes-sdk"))).toBe(path.join(root, "notes-spec"));
    expect(siblingSpecDir(path.join(root, "notes-http"))).toBe(path.join(root, "notes-spec"));
  });

  it("passes when the route exists", () => {
    const root = feature();
    expect(() => requireMatchingRoute({ packageDir: path.join(root, "notes-sdk"), groupName: "notes", targetName: "list", kind: "SDK request" })).not.toThrow();
  });

  it("names the group's routes when it doesn't", () => {
    const root = feature();
    expect(() => requireMatchingRoute({ packageDir: path.join(root, "notes-sdk"), groupName: "notes", targetName: "fetch", kind: "SDK request" })).toThrow(
      /Routes in notes\/: get, list/,
    );
  });

  it("skips a group with no routes yet", () => {
    const root = feature();
    expect(() => requireMatchingRoute({ packageDir: path.join(root, "notes-http"), groupName: "tags", targetName: "list", kind: "handler" })).not.toThrow();
  });

  it("skips packages with no spec beside them", () => {
    const root = mkdtempSync(path.join(tmpdir(), "matching-route-"));
    expect(() => requireMatchingRoute({ packageDir: path.join(root, "x-sdk"), groupName: "a", targetName: "b", kind: "SDK request" })).not.toThrow();
  });
});
