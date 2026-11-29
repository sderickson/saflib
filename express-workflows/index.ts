import { ExpressInitWorkflowDefinition } from "./init.ts";
import { AddHandlerWorkflowDefinition } from "./add-handler.ts";
import type { WorkflowDefinition } from "@saflib/new-workflows";

const workflows: WorkflowDefinition<any, any>[] = [
  ExpressInitWorkflowDefinition,
  AddHandlerWorkflowDefinition,
];

export { ExpressInitWorkflowDefinition, AddHandlerWorkflowDefinition };
export default workflows;
