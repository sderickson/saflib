import type { OpsSupportDraft, OpsSupportNote, OpsSupportTicket, OpsSupportTicketDetail } from "@saflib/ops-spec";

/** The ops token making a support write, recorded as the author under its name. */
export interface OpsSupportAuthor {
  tokenId: string;
  tokenName: string;
}

/** Fields an agent may set on a ticket (`PATCH /ops/support/tickets/{id}`). */
export type OpsSupportTicketPatch = Partial<
  Pick<OpsSupportTicket, "assignee_user_id" | "verifier_user_id" | "work_status">
>;

/** An attachment's bytes, or why an agent can't have them. */
export type OpsSupportAttachmentDownload =
  | { approved: true; contentType: string; data: Buffer }
  | { approved: false };

/** A ticket a deployed commit named (`Support-Ticket: <id>`), and when that commit was made. */
export interface OpsDeployedTicketRef {
  id: string;
  committed_at: string;
}

/**
 * Where `/ops/support/*` reads and writes. The support package provides one
 * (`opsSupportSource` in `@saflib/support-http`); ops doesn't depend on
 * support. Methods return null for an unknown ticket (a 404).
 */
export interface OpsSupportSource {
  list(params: { statuses: OpsSupportTicket["status"][] }): Promise<OpsSupportTicket[]>;
  get(id: string): Promise<OpsSupportTicketDetail | null>;
  addDraft(id: string, draft: { body: string; notes: string | null }, author: OpsSupportAuthor): Promise<OpsSupportDraft | null>;
  addNote(id: string, body: string, author: OpsSupportAuthor): Promise<OpsSupportNote | null>;
  update(id: string, patch: OpsSupportTicketPatch): Promise<OpsSupportTicket | null>;
  getAttachment(id: string, attachmentId: string): Promise<OpsSupportAttachmentDownload | null>;
  /**
   * Called when a process starts with a release stamp naming tickets: moves
   * each assigned or in-progress one whose work changed before its commit to
   * `deployed`. Safe to call on every start.
   */
  markDeployed(refs: OpsDeployedTicketRef[]): Promise<void>;
}
