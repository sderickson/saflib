import { HandledDatabaseError } from "@saflib/drizzle";

/** Superclass for all handled support db errors. */
export class SupportDatabaseError extends HandledDatabaseError {}

/** No ticket with that id (or not the caller's, for user-scoped queries). */
export class SupportTicketNotFoundError extends SupportDatabaseError {}

/** No draft with that id on that ticket, or it's no longer pending. */
export class SupportDraftNotFoundError extends SupportDatabaseError {}

/** No message with that id on that ticket. */
export class SupportMessageNotFoundError extends SupportDatabaseError {}

/** No attachment with that id on that ticket. */
export class SupportAttachmentNotFoundError extends SupportDatabaseError {}

/** The message already has as many attachments as it may. */
export class SupportAttachmentLimitError extends SupportDatabaseError {}
