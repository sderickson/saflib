import { HandledDatabaseError } from "@saflib/drizzle";

/**
 * Superclass for all handled workflows db errors
 */
export class WorkflowsDatabaseError extends HandledDatabaseError {}

/** No run row exists for the given id. */
export class WorkflowRunNotFoundError extends WorkflowsDatabaseError {}

/** No step row exists for the given id. */
export class WorkflowStepNotFoundError extends WorkflowsDatabaseError {}

/** No config row exists for the given id. */
export class WorkflowConfigNotFoundError extends WorkflowsDatabaseError {}
