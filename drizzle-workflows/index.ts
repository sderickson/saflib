import { DrizzleInitWorkflowDefinition } from "./init.ts";
import { AddDrizzleQueryWorkflowDefinition } from "./add-query.ts";
import { UpdateSchemaWorkflowDefinition } from "./update-schema.ts";
import type { WorkflowDefinition } from "@saflib/new-workflows";

const workflows: WorkflowDefinition<any, any>[] = [
  DrizzleInitWorkflowDefinition,
  AddDrizzleQueryWorkflowDefinition,
  UpdateSchemaWorkflowDefinition,
];

export {
  DrizzleInitWorkflowDefinition,
  AddDrizzleQueryWorkflowDefinition,
  UpdateSchemaWorkflowDefinition,
};
export default workflows;
