[**@saflib/support-db**](../../../../index.md)

---

# Type Alias: UpdateTicketPatch

> **UpdateTicketPatch** = `Partial`\<`Pick`\<[`SupportTicketEntity`](../../../../index/interfaces/SupportTicketEntity.md), `"status"` \| `"closed_by"` \| `"email_updates"` \| `"assignee_user_id"` \| `"reminder_sent_at"`\>\>

The fields a status change, the email toggle, assignment or the reminder
job set. Pass `closed_by` with `status: "closed"`, and null when reopening.
