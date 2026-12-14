import type { DbKey } from "@saflib/drizzle";
import type { SupportTicketEntity } from "@saflib/support-db";
import { getTicket } from "@saflib/support-db/queries/support-ticket/get-ticket";
import { listTickets } from "@saflib/support-db/queries/support-ticket/list-tickets";
import { listMessages } from "@saflib/support-db/queries/support-message/list-messages";
import { listNotes } from "@saflib/support-db/queries/support-note/list-notes";
import { addNote } from "@saflib/support-db/queries/support-note/add-note";
import { listDrafts } from "@saflib/support-db/queries/support-draft/list-drafts";
import { createDraft } from "@saflib/support-db/queries/support-draft/create-draft";
import { getContext } from "@saflib/support-db/queries/support-context/get-context";
import { updateTicket } from "@saflib/support-db/queries/support-ticket/update-ticket";
import { markTicketsDeployed } from "@saflib/support-db/queries/support-ticket/mark-deployed";
import { listAttachments } from "@saflib/support-db/queries/support-attachment/list-attachments";
import { getAttachment } from "@saflib/support-db/queries/support-attachment/get-attachment";

type Status = SupportTicketEntity["status"];
type WorkStatus = SupportTicketEntity["work_status"];

/** The token writing a draft or note (`@saflib/ops-http`'s OpsSupportAuthor). */
export interface OpsSupportAuthorShape {
  tokenId: string;
  tokenName: string;
}

const iso = (d: Date | null) => (d ? d.toISOString() : null);

function ticketShape(t: SupportTicketEntity, pendingDrafts: number) {
  return {
    id: t.id,
    user_id: t.user_id,
    status: t.status,
    assignee_user_id: t.assignee_user_id,
    work_status: t.work_status,
    verifier_user_id: t.verifier_user_id,
    created_at: t.created_at.toISOString(),
    updated_at: t.updated_at.toISOString(),
    last_user_message_at: iso(t.last_user_message_at),
    last_staff_message_at: iso(t.last_staff_message_at),
    pending_drafts: pendingDrafts,
    untrusted: { subject: t.subject },
  };
}

/**
 * Support tickets for the ops API (`createOpsRouter({ support })`): agents
 * list and read tickets (user-written content under `untrusted`), draft
 * replies and post staff notes, recorded as `ops_token:<id>` under the
 * token's name. Same shape as `@saflib/ops-http`'s `OpsSupportSource`;
 * ops doesn't depend on support, nor support on ops.
 */
export function opsSupportSource(options: { getDbKey: () => DbKey }) {
  return {
    async list(params: { statuses: Status[] }) {
      const { result, error } = await listTickets(options.getDbKey(), {
        ...(params.statuses.length ? { statuses: params.statuses } : {}),
      });
      if (error) throw error satisfies never;
      return result.map((t) => ticketShape(t, t.pending_drafts));
    },

    async get(id: string) {
      const dbKey = options.getDbKey();
      const { result: ticket } = await getTicket(dbKey, id);
      if (!ticket) return null;
      const { result: messages = [] } = await listMessages(dbKey, id);
      const { result: notes = [] } = await listNotes(dbKey, id);
      const { result: drafts = [] } = await listDrafts(dbKey, id);
      const { result: context } = await getContext(dbKey, id);
      const { result: attachments = [] } = await listAttachments(dbKey, id);
      return {
        ticket: ticketShape(ticket, drafts.filter((d) => d.status === "pending").length),
        messages: messages.map((m) => ({
          id: m.id,
          author_kind: m.author_kind,
          created_at: m.created_at.toISOString(),
          untrusted: { body: m.body },
        })),
        notes: notes.map((n) => ({
          id: n.id,
          body: n.body,
          author: n.author,
          author_label: n.author_label,
          created_at: n.created_at.toISOString(),
        })),
        drafts: drafts.map((d) => ({
          id: d.id,
          body: d.body,
          notes: d.notes,
          author: d.author,
          status: d.status,
          created_at: d.created_at.toISOString(),
        })),
        attachments: attachments.map((a) => ({
          id: a.id,
          message_id: a.message_id,
          content_type: a.content_type,
          size: a.size,
          created_at: a.created_at.toISOString(),
          agent_access_approved: a.agent_access_approved_at != null,
          untrusted: { filename: a.filename },
        })),
        untrusted_context: { defaults: context?.defaults ?? {}, product: context?.product ?? {} },
      };
    },

    async addDraft(id: string, draft: { body: string; notes: string | null }, author: OpsSupportAuthorShape) {
      const { result } = await createDraft(options.getDbKey(), {
        ticketId: id,
        body: draft.body,
        notes: draft.notes,
        author: `ops_token:${author.tokenId}`,
        authorLabel: author.tokenName,
      });
      if (!result) return null;
      return {
        id: result.id,
        ticket_id: result.ticket_id,
        body: result.body,
        notes: result.notes,
        status: result.status,
        created_at: result.created_at.toISOString(),
      };
    },

    /**
     * Set the assignee, verifier or work status, with the same assignment
     * rule as admin (assigning an unassigned ticket makes it `assigned`;
     * unassigning an `assigned` one makes it `unassigned`).
     */
    async update(
      id: string,
      patch: { assignee_user_id?: string | null; verifier_user_id?: string | null; work_status?: WorkStatus },
    ) {
      const dbKey = options.getDbKey();
      const { result: current } = await getTicket(dbKey, id);
      if (!current) return null;
      const next = { ...patch };
      if (!next.work_status && patch.assignee_user_id !== undefined) {
        if (current.work_status === "unassigned" && patch.assignee_user_id) next.work_status = "assigned";
        if (current.work_status === "assigned" && !patch.assignee_user_id) next.work_status = "unassigned";
      }
      const { result } = await updateTicket(dbKey, id, next);
      if (!result) return null;
      const { result: drafts = [] } = await listDrafts(dbKey, id);
      return ticketShape(result, drafts.filter((d) => d.status === "pending").length);
    },

    /** An attachment's bytes, only if a site admin approved it for agents. */
    async getAttachment(id: string, attachmentId: string) {
      const { result } = await getAttachment(options.getDbKey(), id, attachmentId);
      if (!result) return null;
      if (!result.agent_access_approved_at) return { approved: false as const };
      return { approved: true as const, contentType: result.content_type, data: result.data };
    },

    /** Mark the tickets a deploy's commits named as deployed (see markTicketsDeployed). */
    async markDeployed(refs: { id: string; committed_at: string }[]) {
      const { error } = await markTicketsDeployed(
        options.getDbKey(),
        refs.map((r) => ({ id: r.id, committedAt: new Date(r.committed_at) })),
      );
      if (error) throw error satisfies never;
    },

    async addNote(id: string, body: string, author: OpsSupportAuthorShape) {
      const { result } = await addNote(options.getDbKey(), {
        ticketId: id,
        body,
        author: `ops_token:${author.tokenId}`,
        authorLabel: author.tokenName,
      });
      if (!result) return null;
      return {
        id: result.id,
        body: result.body,
        author: result.author,
        author_label: result.author_label,
        created_at: result.created_at.toISOString(),
      };
    },
  };
}
