import { describe, it, expect } from "vitest";
import { assertClosedRequestBodies } from "./request-bodies.ts";

function docWithBody(schema: unknown, operation: Record<string, unknown> = {}) {
  return {
    paths: {
      "/things/{id}": {
        patch: {
          operationId: "updateThing",
          requestBody: { content: { "application/json": { schema } } },
          ...operation,
        },
      },
    },
    components: {
      schemas: {
        OpenPatch: {
          type: "object",
          additionalProperties: true,
          properties: { value: { type: "string" } },
        },
      },
    },
  };
}

/** The violation lines of the thrown message, or [] when it passes. */
function violations(doc: unknown): string[] {
  try {
    assertClosedRequestBodies(doc);
    return [];
  } catch (error) {
    return (error as Error).message
      .split("\n")
      .filter((line) => line.startsWith("  "))
      .map((line) => line.trim());
  }
}

describe("assertClosedRequestBodies", () => {
  it("passes closed objects and objects that leave additionalProperties unset", () => {
    const doc = docWithBody({
      type: "object",
      additionalProperties: false,
      properties: {
        name: { type: "string" },
        nested: { type: "object", properties: { a: { type: "string" } } },
      },
    });
    expect(violations(doc)).toEqual([]);
  });

  it("passes free-form maps", () => {
    const doc = docWithBody({
      type: "object",
      additionalProperties: false,
      properties: {
        answers: { type: "object", additionalProperties: true },
        typed: { type: "object", additionalProperties: { type: "string" } },
      },
    });
    expect(violations(doc)).toEqual([]);
  });

  it("flags an open root object with named properties", () => {
    const doc = docWithBody({
      type: "object",
      additionalProperties: true,
      properties: { interpreter_language: { type: "string" } },
    });
    expect(violations(doc)).toEqual(["updateThing: /"]);
  });

  it("flags open objects nested in properties, items, and local $refs", () => {
    const doc = docWithBody({
      type: "object",
      properties: {
        pick: {
          type: "object",
          additionalProperties: true,
          properties: { value: { type: "string" } },
        },
        list: { type: "array", items: { $ref: "#/components/schemas/OpenPatch" } },
      },
    });
    expect(violations(doc)).toEqual([
      "updateThing: /pick",
      "updateThing: /list/[](#/components/schemas/OpenPatch)",
    ]);
  });

  it("skips operations marked x-open-request-body", () => {
    const doc = docWithBody(
      {
        type: "object",
        additionalProperties: true,
        properties: { type: { type: "string" } },
      },
      { "x-open-request-body": true },
    );
    expect(violations(doc)).toEqual([]);
  });
});
