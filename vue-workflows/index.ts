// BEGIN WORKFLOW AREA workflow-imports FOR workflows/add-workflow
import { AddE2eTestWorkflowDefinition } from "./add-e2e-test.ts";
import { AddSpaWorkflowDefinition } from "./add-spa.ts";
import { AddStaticSiteWorkflowDefinition } from "./add-static-site.ts";
import { AddSpaViewWorkflowDefinition, AddSpaPageWorkflowDefinition } from "./add-view.ts";
import { InitVueLibraryWorkflowDefinition } from "./init-library.ts";
import { VueAddLibraryPageWorkflowDefinition } from "./add-library-page.ts";
// END WORKFLOW AREA
import type { WorkflowDefinition } from "@saflib/new-workflows";

const workflows: WorkflowDefinition<any, any>[] = [
  // BEGIN WORKFLOW AREA workflow-array FOR workflows/add-workflow
  AddE2eTestWorkflowDefinition,
  AddSpaWorkflowDefinition,
  AddStaticSiteWorkflowDefinition,
  AddSpaViewWorkflowDefinition,
  InitVueLibraryWorkflowDefinition,
  VueAddLibraryPageWorkflowDefinition,
  // END WORKFLOW AREA
];

export {
  // BEGIN WORKFLOW AREA workflow-exports FOR workflows/add-workflow
  AddE2eTestWorkflowDefinition,
  AddSpaWorkflowDefinition,
  AddStaticSiteWorkflowDefinition,
  AddSpaViewWorkflowDefinition,
  AddSpaPageWorkflowDefinition,
  InitVueLibraryWorkflowDefinition,
  VueAddLibraryPageWorkflowDefinition,
  // END WORKFLOW AREA
};
export default workflows;
