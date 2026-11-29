import { describe, expect, it } from "vitest";
import { formatWorkflowList } from "./list.ts";

describe("formatWorkflowList", () => {
  const workflows = [
    { id: "vue/add-view", description: "Add a view\n  to a SPA.", input: [{ name: "path", description: "Where", type: "string" as const }] },
    { id: "drizzle/add-query", description: "Add a query.", input: [] },
  ];

  it("lists ids with one-line descriptions, sorted", () => {
    expect(formatWorkflowList(workflows)).toBe("drizzle/add-query  Add a query.\nvue/add-view       Add a view to a SPA.");
  });

  it("adds arguments with details", () => {
    expect(formatWorkflowList(workflows, { details: true })).toContain("  - (string) path: Where");
  });
});
