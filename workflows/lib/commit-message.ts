import path from "node:path";

/**
 * Builds the message for a run's one commit. Steps stage their changes as
 * checkpoints (see `stageCheckpoint`); when the root run finishes, everything
 * it did is committed together:
 *
 *     results-payments phase 2: Push finalized matters to Stripe
 *
 *     Add invoice items for each finalized matter, then push them.
 *
 *     Steps:
 *     1 copy: push-to-stripe
 *     2.1 openapi/route(push-to-stripe) update: route
 *     2.2 npm run test
 *
 *     Workflow-Plan: product/plans/notes/2026-10-14-results-payments
 *     Workflow-Run: Bd0roKh92yfr
 *
 * Step addresses are 1-based step numbers down the chain of nested runs, as
 * the dev site shows them. Trailers keep history searchable with git alone,
 * e.g. `git log --grep 'Workflow-Run: Bd0roKh92yfr'`.
 */

/** The parts of a `workflow_run` row the message needs. */
export interface CommitRunInfo {
  id: string;
  workflow_ref: string;
  input: Record<string, unknown>;
  /** Index of the step in the parent that called this run; null for the root. */
  parent_step_index: number | null;
  /** Used to show file paths relative to the root run's directory. */
  cwd?: string;
}


const SUBJECT_MAX = 72;
const BODY_WIDTH = 72;
const PROMPT_PARAGRAPH_MAX = 600;

/** `<plan dir>/<date>-<name>/phase-<n>-….workflow.yaml` */
const PLAN_FILE_PATTERN = /^(.*?\d{4}-\d{2}-\d{2}-([^/]+))\/(phase-(\d+)[^/]*\.(?:ya?ml|json))$/;

export interface PlanFileInfo {
  /** Folder holding the plan's files, e.g. `product/plans/notes/2026-10-14-results-payments`. */
  planDir: string;
  /** The folder name without its date, e.g. `results-payments`. */
  planName: string;
  phase: number;
  fileName: string;
}

export function parsePlanFile(workflowRef: string): PlanFileInfo | undefined {
  const match = PLAN_FILE_PATTERN.exec(workflowRef);
  if (!match) return undefined;
  return {
    planDir: match[1],
    planName: match[2],
    fileName: match[3],
    phase: Number(match[4]),
  };
}

/** What a nested run is building, from its input: `name`, else `path`'s basename. */
export function describeRunSubject(input: Record<string, unknown>): string | undefined {
  if (typeof input.name === "string" && input.name.trim()) return input.name.trim();
  if (typeof input.path === "string" && input.path.trim()) {
    const base = path.basename(input.path.trim());
    const dot = base.indexOf(".");
    return dot > 0 ? base.slice(0, dot) : base;
  }
  return undefined;
}

/** First non-empty line, minus markdown emphasis/heading markers. */
export function firstLine(text: string): string {
  const line = text.split("\n").find((l) => l.trim()) ?? "";
  return stripMarkdown(line);
}

/** First paragraph (up to a blank line), unwrapped onto one line. */
export function firstParagraph(text: string): string {
  const paragraph = text.trim().split(/\n\s*\n/)[0] ?? "";
  return stripMarkdown(paragraph.replace(/\s*\n\s*/g, " "));
}

function stripMarkdown(text: string): string {
  return text
    .replace(/^\s*#+\s*/, "")
    .replace(/\*\*|__|`/g, "")
    .trim();
}

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, Math.max(0, max - 1)).trimEnd()}…`;
}

function wrap(text: string, width = BODY_WIDTH): string {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    if (line && line.length + 1 + word.length > width) {
      lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  if (line) lines.push(line);
  return lines.join("\n");
}

function runLabel(run: CommitRunInfo): string {
  const subject = describeRunSubject(run.input);
  return subject ? `${run.workflow_ref}(${subject})` : run.workflow_ref;
}

/** One step the run took, for the commit body. */
export interface RunCommitStep {
  /** 1-based step numbers down the chain of nested runs, e.g. `2.7.2`. */
  address: string;
  label: string;
}

export interface RunCommitInput {
  root: CommitRunInfo;
  /** Every step that ran, nested ones included, in order. */
  steps: RunCommitStep[];
}

const STEP_LABEL_MAX = 100;

/** The message for a finished root run's one commit (see the module doc). */
export function buildRunCommitMessage(input: RunCommitInput): string {
  const { root } = input;
  const plan = parsePlanFile(root.workflow_ref);
  const prompt = typeof root.input.prompt === "string" && root.input.prompt.trim() ? root.input.prompt : undefined;
  const prefix = plan ? `${plan.planName} phase ${plan.phase}` : runLabel(root);
  // The prompt's first line names the change when it fits; a cut-off one
  // reads worse than the workflow label alone, and the prompt is in the body.
  const promptSubject = prompt ? `${prefix}: ${firstLine(prompt)}` : undefined;
  const subject = promptSubject && promptSubject.length <= SUBJECT_MAX ? promptSubject : prefix;

  const paragraphs: string[] = [];
  if (prompt) paragraphs.push(wrap(truncate(firstParagraph(prompt), PROMPT_PARAGRAPH_MAX)));
  if (input.steps.length) {
    paragraphs.push(
      ["Steps:", ...input.steps.map((s) => `${s.address} ${truncate(s.label, STEP_LABEL_MAX)}`)].join("\n"),
    );
  }
  const trailers: string[] = [];
  if (plan) trailers.push(`Workflow-Plan: ${plan.planDir}`);
  trailers.push(`Workflow-Run: ${root.id}`);
  paragraphs.push(trailers.join("\n"));
  return [subject, ...paragraphs].join("\n\n");
}
