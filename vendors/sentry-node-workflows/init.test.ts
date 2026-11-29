import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import path from "node:path";
import { SentryInitWorkflowDefinition } from "./init.ts";

describe("sentry/init", () => {
  it("points the operator at a manual setup doc that exists", () => {
    const doc = path.join(
      import.meta.dirname,
      "../sentry-node/docs/manual-setup.md",
    );
    expect(existsSync(doc)).toBe(true);
    const lastStep = SentryInitWorkflowDefinition.steps.at(-1)!;
    const input = lastStep.input({ context: {} }) as { prompt: string };
    expect(input.prompt).toContain(doc);
  });
});
