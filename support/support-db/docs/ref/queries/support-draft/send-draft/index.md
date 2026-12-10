[**@saflib/support-db**](../../../index.md)

---

# queries/support-draft/send-draft

## Interfaces

| Interface                                        | Description                                                         |
| ------------------------------------------------ | ------------------------------------------------------------------- |
| [SendDraftData](interfaces/SendDraftData.md)     | The sent message, the ticket afterwards, and the draft marked sent. |
| [SendDraftParams](interfaces/SendDraftParams.md) | A pending draft to send, as staff edited it.                        |

## Type Aliases

| Type Alias                                       | Description                                                   |
| ------------------------------------------------ | ------------------------------------------------------------- |
| [SendDraftError](type-aliases/SendDraftError.md) | Returned when the draft isn't a pending draft on that ticket. |

## Variables

| Variable                            | Description                                                                                                                                         |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| [sendDraft](variables/sendDraft.md) | Send a pending draft as a staff reply, in one transaction: adds the message, moves the ticket along like any staff reply, and marks the draft sent. |
