[**@saflib/support-db**](../../../index.md)

---

# queries/support-ticket/list-tickets

## Interfaces

| Interface                                            | Description                                                        |
| ---------------------------------------------------- | ------------------------------------------------------------------ |
| [ListTicketsFilter](interfaces/ListTicketsFilter.md) | Which tickets staff want to see. Omitted filters match everything. |

## Type Aliases

| Type Alias                                   | Description                                                    |
| -------------------------------------------- | -------------------------------------------------------------- |
| [ListedTicket](type-aliases/ListedTicket.md) | A ticket with how many drafts are waiting for staff to review. |

## Variables

| Variable                                | Description                                                                                                                                    |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| [listTickets](variables/listTickets.md) | Tickets for staff: `open` first (oldest first, so the longest wait is on top), then `waiting_on_user`, then `closed` (both most recent first). |
