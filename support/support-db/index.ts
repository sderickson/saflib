export {
  SupportTicketNotFoundError,
  SupportDraftNotFoundError,
  SupportMessageNotFoundError,
  SupportAttachmentNotFoundError,
  SupportAttachmentLimitError,
} from "./errors.ts";
import { supportDbManager } from "./instances.ts";

/** For managing connections to the support database. */
export const supportDb = supportDbManager.publicInterface();

export type { SupportTicketEntity, SupportTicketStatus, SupportTicketCloser } from "./schemas/support-ticket.ts";
export type { SupportMessageEntity, SupportMessageAuthorKind } from "./schemas/support-message.ts";
export type { SupportContextEntity, SupportContextValues } from "./schemas/support-context.ts";
export type { SupportDraftEntity, SupportDraftStatus } from "./schemas/support-draft.ts";
export type { SupportNoteEntity } from "./schemas/support-note.ts";
export type { SupportAttachmentEntity, SupportAttachmentInfo } from "./schemas/support-attachment.ts";
