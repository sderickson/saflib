import type { Command } from "commander";
import type { DbKey } from "@saflib/drizzle";
import type { WorkflowDefinition } from "@saflib/new-workflows";

/** The workflows one package defines, as its default export lists them. */
export interface WorkflowPackage {
  packageName: string;
  workflows: WorkflowDefinition<any, any>[];
}

export interface CliContext {
  program: Command;
  /** Every workflow in `packages`, in one list. */
  registry: WorkflowDefinition<any, any>[];
  /** The same workflows grouped by package, for `list`. Absent: `list` shows all. */
  packages?: WorkflowPackage[];
  dbKey: DbKey;
}
