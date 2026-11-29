import { describe, it, expect } from "vitest";
import { HelloWorkflowDefinition, type WorkflowDefinition } from "@saflib/new-workflows";
import { workflowsForPackage } from "./list.ts";

const other = { ...HelloWorkflowDefinition, id: "other/thing" } as WorkflowDefinition<any, any>;
const packages = [
  { packageName: "@acme/widgets-workflows", workflows: [HelloWorkflowDefinition] },
  { packageName: "@acme/other-workflows", workflows: [other] },
];

describe("workflowsForPackage", () => {
  it("matches a -workflows package from the package it scaffolds for", () => {
    expect(workflowsForPackage(packages, "@acme/widgets")).toEqual([HelloWorkflowDefinition]);
  });

  it("matches the -workflows package itself", () => {
    expect(workflowsForPackage(packages, "@acme/other-workflows")).toEqual([other]);
  });

  it("returns none for a package that owns no workflows", () => {
    expect(workflowsForPackage(packages, "@acme/app")).toEqual([]);
  });
});
