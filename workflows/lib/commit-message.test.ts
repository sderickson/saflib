import { describe, it, expect } from "vitest";
import { buildRunCommitMessage, describeRunSubject, firstLine, parsePlanFile } from "./commit-message.ts";

const PLAN_REF = "product/plans/notes/2026-10-14-results-payments/phase-2-stripe-invoice-items.workflow.yaml";

describe("buildRunCommitMessage", () => {
  it("names a plan run by plan and phase, lists every step by address, and adds trailers", () => {
    const msg = buildRunCommitMessage({
      root: { id: "Bd0roKh92yfr", workflow_ref: PLAN_REF, input: {}, parent_step_index: null },
      steps: [
        { address: "1", label: "copy: push-to-stripe" },
        { address: "2", label: "call-workflow" },
        { address: "2.1", label: "openapi/route(push-to-stripe) update: route" },
      ],
    });
    expect(msg).toBe(
      [
        "results-payments phase 2",
        "",
        "Steps:\n1 copy: push-to-stripe\n2 call-workflow\n2.1 openapi/route(push-to-stripe) update: route",
        "",
        "Workflow-Plan: product/plans/notes/2026-10-14-results-payments\nWorkflow-Run: Bd0roKh92yfr",
      ].join("\n"),
    );
  });

  it("names a code workflow run by id and subject, with its prompt's first line and paragraph", () => {
    const msg = buildRunCommitMessage({
      root: {
        id: "r1",
        workflow_ref: "vue/add-library-page",
        input: { name: "security-scans", prompt: "**List scans** with findings.\nMore.\n\nSecond paragraph." },
        parent_step_index: null,
      },
      steps: [],
    });
    const [subject, body, trailers] = msg.split("\n\n");
    expect(subject).toBe("vue/add-library-page(security-scans): List scans with findings.");
    expect(body).toBe("List scans with findings. More.");
    expect(trailers).toBe("Workflow-Run: r1");
  });

  it("keeps the subject within 72 characters", () => {
    const msg = buildRunCommitMessage({
      root: { id: "r", workflow_ref: "openapi/route", input: { prompt: "x".repeat(200) }, parent_step_index: null },
      steps: [],
    });
    expect(msg.split("\n")[0]!.length).toBeLessThanOrEqual(72);
  });

  it("uses the workflow label alone, not a cut-off prompt, when the prompt's first line doesn't fit", () => {
    const prompt = "Move every packet whose form is an older version of the same lineage onto the latest version";
    const msg = buildRunCommitMessage({
      root: { id: "r", workflow_ref: "drizzle/add-query", input: { path: "./queries/packet/move.ts", prompt }, parent_step_index: null },
      steps: [],
    });
    const [subject, body] = msg.split("\n\n");
    expect(subject).toBe("drizzle/add-query(move)");
    expect(body).toContain("Move every packet whose form is an older version");
  });
});

describe("helpers", () => {
  it("parses plan files, and ignores other workflow refs", () => {
    expect(parsePlanFile(PLAN_REF)).toEqual({
      planDir: "product/plans/notes/2026-10-14-results-payments",
      planName: "results-payments",
      fileName: "phase-2-stripe-invoice-items.workflow.yaml",
      phase: 2,
    });
    expect(parsePlanFile("openapi/route")).toBeUndefined();
  });

  it("describes a run by its name, else its path's basename", () => {
    expect(describeRunSubject({ name: "org", path: "./x.ts" })).toBe("org");
    expect(describeRunSubject({ path: "./queries/matter-finalization/insert-if-new.ts" })).toBe(
      "insert-if-new",
    );
    expect(describeRunSubject({ path: "./pages/orgs" })).toBe("orgs");
    expect(describeRunSubject({ prompt: "x" })).toBeUndefined();
  });

  it("takes the first non-empty line without markdown markers", () => {
    expect(firstLine("\n## Decide whether **POST /x** needs `auth`\nmore")).toBe(
      "Decide whether POST /x needs auth",
    );
  });
});
