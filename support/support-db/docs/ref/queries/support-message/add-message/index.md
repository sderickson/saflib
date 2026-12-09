[**@saflib/support-db**](../../../index.md)

---

# queries/support-message/add-message

## Interfaces

| Interface                                          | Description                                                   |
| -------------------------------------------------- | ------------------------------------------------------------- |
| [AddMessageData](interfaces/AddMessageData.md)     | The new message and the ticket as it is afterwards.           |
| [AddMessageParams](interfaces/AddMessageParams.md) | A message to add, and the status the ticket moves to with it. |

## Type Aliases

| Type Alias                                         | Description                         |
| -------------------------------------------------- | ----------------------------------- |
| [AddMessageError](type-aliases/AddMessageError.md) | Returned when no ticket has the id. |

## Variables

| Variable                              | Description                                                                                                                                                                                                          |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [addMessage](variables/addMessage.md) | Add a message to a ticket's thread and move the ticket along, in one transaction: sets the status (and `closed_by`), the author's last-message time, and clears `reminder_sent_at` so the auto-close clock restarts. |
