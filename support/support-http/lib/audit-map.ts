/** Same shape as `@saflib/audit-http`'s `AuditMapEntry` (support doesn't depend on audit). */
export interface SupportAuditMapEntry {
  eventType: string;
  resourceType: string;
  machineOnly?: boolean;
}

const ticket = (eventType: string): SupportAuditMapEntry => ({ eventType, resourceType: "support_ticket" });

/**
 * Audit entries for the support routes, for a product's audit map
 * (`{ ...supportAuditMap, ...productEntries }`). Every change to a ticket is
 * recorded, the user's own and staff's (replies, attachments, status, assignment, notes,
 * discarded drafts, agent access to attachments); reads aren't.
 */
export const supportAuditMap: Record<string, SupportAuditMapEntry> = {
  "POST /support/tickets": ticket("support_ticket.create"),
  "POST /support/tickets/:id/messages": ticket("support_ticket.reply"),
  "PATCH /support/tickets/:id": ticket("support_ticket.update"),
  "POST /support/tickets/:id/messages/:messageId/attachments": ticket("support_ticket.attach"),
  "POST /admin/support/tickets/:id/messages": ticket("support_ticket.staff_reply"),
  "PATCH /admin/support/tickets/:id": ticket("support_ticket.staff_update"),
  "POST /admin/support/tickets/:id/notes": ticket("support_ticket.note"),
  "POST /admin/support/tickets/:id/drafts/:draftId/discard": ticket("support_ticket.draft_discard"),
  "PUT /admin/support/tickets/:id/attachments/:attachmentId/agent-access": ticket(
    "support_ticket.attachment_agent_access",
  ),
};
