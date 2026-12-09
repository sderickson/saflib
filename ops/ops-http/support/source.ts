import type { OpsSupportDraft, OpsSupportNote, OpsSupportTicket, OpsSupportTicketDetail } from "@saflib/ops-spec";

/** The ops token making a support write, recorded as the author under its name. */
export interface OpsSupportAuthor {
  tokenId: string;
  tokenName: string;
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
}
