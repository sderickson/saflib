[**@saflib/support-db**](../../../index.md)

---

# queries/support-ticket/mark-ticket-read

## Variables

| Variable                                      | Description                                                                                                                                                                                |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [markTicketRead](variables/markTicketRead.md) | Record that the user opened the ticket (`user_read_at`), so staff replies before now count as read. Leaves `updated_at` alone: reading isn't a change. Does nothing for an unknown ticket. |
