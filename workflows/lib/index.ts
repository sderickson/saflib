export * from "./types.ts";
export * from "./output.ts";
export {
  defineWorkflow,
  step,
  createRun,
  advanceRun,
  isRunAdvancing,
  type AdvanceRunOptions,
} from "./engine.ts";
export {
  sendFreeformAgentMessage,
  FREEFORM_MESSAGE_MARKER,
  type FreeformAgentMessageResult,
} from "./freeform-agent-message.ts";
export { stepSkipIf, isWorkflowStepSkip } from "./conditional-step.ts";
export { commitIfDirty, revertUncommittedChanges, uncommittedFiles } from "./git.ts";
export { RUN_LOCK_MESSAGE } from "./run-lock.ts";

export {
  runCopyStep,
  repairJsonAfterDroppedLines,
  resolveCopyTargetPaths,
  resolveCopyTargetPath,
  type CopyStepInput,
} from "./steps/copy/copy-step.ts";
export { runUpdateStep, type UpdateStepInput } from "./steps/update.ts";
export { runPromptStep, type PromptStepInput } from "./steps/prompt.ts";
export { runCommandStep, type CommandStepInput } from "./steps/command.ts";
export { runCdStep, type CdStepInput } from "./steps/cd.ts";
export { runNpmScriptStep, type NpmScriptStepInput } from "./steps/npm-script.ts";
export {
  runTransformFileStep,
  type TransformFileStepInput,
} from "./steps/transform-file.ts";
export {
  runCallWorkflowStep,
  type CallWorkflowStepInput,
} from "./steps/call-workflow.ts";

export {
  validateWorkflowConfigBody,
} from "./config/validate.ts";
export { compileConfigWorkflow } from "./config/compile.ts";
export { loadWorkflowDefinition } from "./load-definition.ts";
export {
  describeWorkflowSteps,
  summarizeStepInput,
  type WorkflowRunStepDescription,
} from "./describe-steps.ts";
export { cancelActiveAgentProcess } from "./agents/registry.ts";
export { cancelRunAndDescendants } from "./cancel-run.ts";
export {
  pruneWorkflowHistory,
  DEFAULT_LOG_RETENTION_DAYS,
  DEFAULT_RAW_OUTPUT_RETENTION_DAYS,
  type PruneWorkflowHistoryOptions,
  type PruneWorkflowHistoryResult,
} from "./prune-history.ts";
export {
  parseGotoPath,
  formatGotoPath,
  buildStepTree,
  gotoRunStep,
  formatStepTree,
  GotoPathError,
  type StepTreeNode,
  type GotoRunStepResult,
} from "./goto.ts";
export { CANCELLED_BY_USER_MESSAGE } from "./agents/claude-agent.ts";
export {
  parseToolLogPayload,
  type ToolUseLogPayload,
  type ToolResultLogPayload,
  type ToolLogPayload,
} from "./agents/tool-log-payload.ts";

export {
  getPackageName,
  checkPackageDependency,
  parsePackageName,
  parsePath,
  makeLineReplace,
  isSkippedStubRefLine,
  type ParsePackageNameInput,
  type ParsePackageNameOutput,
  type ParsePathInput,
  type ParsePathOutput,
} from "./templating.ts";

export { requireMatchingRoute } from "./matching-route.ts";

export {
  resolveOffshootInitContext,
  makeOffshootLineReplace,
  parentLayerPackageJsonPath,
  type OffshootInitContext,
  type OffshootLayer,
} from "./offshoot.ts";

export { HelloWorkflowDefinition } from "./example-workflows/hello-workflow.ts";

export {
  checkRun,
  previewRun,
  type PreviewResult,
  type PreviewStepEntry,
  type PreviewRunOptions,
  type PreviewFileChange,
} from "./preview/preview-run.ts";
export {
  isExpectedPreviewSkip,
  isMechanicalPreviewFailure,
} from "./preview/preview-failures.ts";
export { type WorkflowWorkspaceConfig, runBranchName } from "./workspace.ts";
