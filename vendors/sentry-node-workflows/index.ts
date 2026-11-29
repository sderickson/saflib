import { SentryInitWorkflowDefinition } from "./init.ts";
import type { WorkflowDefinition } from "@saflib/new-workflows";

const workflows: WorkflowDefinition<any, any>[] = [
  SentryInitWorkflowDefinition,
];

export { SentryInitWorkflowDefinition };
export default workflows;
