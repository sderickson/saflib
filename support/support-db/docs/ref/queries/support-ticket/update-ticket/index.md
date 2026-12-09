[**@saflib/support-db**](../../../index.md)

---

# queries/support-ticket/update-ticket

## Type Aliases

| Type Alias                                             | Description                                                                                                                                          |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| [UpdateTicketError](type-aliases/UpdateTicketError.md) | Returned when no ticket has the id.                                                                                                                  |
| [UpdateTicketPatch](type-aliases/UpdateTicketPatch.md) | The fields a status change, the email toggle, assignment or the reminder job set. Pass `closed_by` with `status: "closed"`, and null when reopening. |

## Variables

| Variable                                  | Description                                                                            |
| ----------------------------------------- | -------------------------------------------------------------------------------------- |
| [updateTicket](variables/updateTicket.md) | Update a ticket's status, email toggle, assignee or reminder time; bumps `updated_at`. |
