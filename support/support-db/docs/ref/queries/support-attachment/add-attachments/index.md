[**@saflib/support-db**](../../../index.md)

---

# queries/support-attachment/add-attachments

## Interfaces

| Interface                                                  | Description                                 |
| ---------------------------------------------------------- | ------------------------------------------- |
| [AddAttachmentsParams](interfaces/AddAttachmentsParams.md) | Files to attach to one message on a ticket. |

## Type Aliases

| Type Alias                                                 | Description                                                                    |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------ |
| [AddAttachmentsError](type-aliases/AddAttachmentsError.md) | No such message on that ticket, or the message would pass the per-message cap. |

## Variables

| Variable                                      | Description                                                                                                                             |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| [addAttachments](variables/addAttachments.md) | Attach files to a message on a ticket, all or none. Callers check who may attach (the message's author) and the files' types and sizes. |
