[**@saflib/support-db**](../index.md)

---

# index

## Classes

| Class                                                                       | Description                                                            |
| --------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| [SupportAttachmentLimitError](classes/SupportAttachmentLimitError.md)       | The message already has as many attachments as it may.                 |
| [SupportAttachmentNotFoundError](classes/SupportAttachmentNotFoundError.md) | No attachment with that id on that ticket.                             |
| [SupportDraftNotFoundError](classes/SupportDraftNotFoundError.md)           | No draft with that id on that ticket, or it's no longer pending.       |
| [SupportMessageNotFoundError](classes/SupportMessageNotFoundError.md)       | No message with that id on that ticket.                                |
| [SupportTicketNotFoundError](classes/SupportTicketNotFoundError.md)         | No ticket with that id (or not the caller's, for user-scoped queries). |

## Interfaces

| Interface                                                        | Description                                                                                                                                                                                                 |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [SupportAttachmentEntity](interfaces/SupportAttachmentEntity.md) | A file attached to a message (a screenshot, a PDF). The bytes live in the support database itself, so they're backed up with the ticket and need no other storage; sizes are capped where they're uploaded. |
| [SupportContextEntity](interfaces/SupportContextEntity.md)       | What the app attached when the ticket was filed: the same object the support dialog showed the user. One row per ticket, written with it.                                                                   |
| [SupportDraftEntity](interfaces/SupportDraftEntity.md)           | A reply drafted for staff to review, usually by an agent through the ops API. Staff edit it and send it as a message, or discard it; the user never sees a draft.                                           |
| [SupportMessageEntity](interfaces/SupportMessageEntity.md)       | A message in a ticket's thread, visible to the user. Plain text, shown as text. Messages aren't edited or deleted.                                                                                          |
| [SupportNoteEntity](interfaces/SupportNoteEntity.md)             | A staff-only note on a ticket: what someone found, decided or wants a colleague to know. Site admins write them in admin; agents post them through the ops API. Never shown to the user.                    |
| [SupportTicketEntity](interfaces/SupportTicketEntity.md)         | A support request a signed-in user filed.                                                                                                                                                                   |

## Type Aliases

| Type Alias                                                           | Description                                                    |
| -------------------------------------------------------------------- | -------------------------------------------------------------- |
| [SupportAttachmentInfo](type-aliases/SupportAttachmentInfo.md)       | An attachment without its bytes, as lists return it.           |
| [SupportContextValues](type-aliases/SupportContextValues.md)         | A JSON object of context values, as the client collected them. |
| [SupportDraftStatus](type-aliases/SupportDraftStatus.md)             | Where a draft is; see supportDraftStatuses.                    |
| [SupportMessageAuthorKind](type-aliases/SupportMessageAuthorKind.md) | Who wrote a message; see supportMessageAuthorKinds.            |
| [SupportTicketCloser](type-aliases/SupportTicketCloser.md)           | Who closed a ticket; see supportTicketClosers.                 |
| [SupportTicketStatus](type-aliases/SupportTicketStatus.md)           | Where a ticket is; see supportTicketStatuses.                  |

## Variables

| Variable                            | Description                                       |
| ----------------------------------- | ------------------------------------------------- |
| [supportDb](variables/supportDb.md) | For managing connections to the support database. |
