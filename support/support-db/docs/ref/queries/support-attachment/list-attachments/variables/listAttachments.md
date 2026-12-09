[**@saflib/support-db**](../../../../index.md)

---

# Variable: listAttachments

> `const` **listAttachments**: (`dbKey`, `ticketId`) => `Promise`\<`ReturnsError`\<[`SupportAttachmentInfo`](../../../../index/type-aliases/SupportAttachmentInfo.md)[], `never`\>\>

A ticket's attachments without their bytes, oldest first. Empty for an unknown ticket.

## Parameters

| Parameter  | Type     |
| ---------- | -------- |
| `dbKey`    | `symbol` |
| `ticketId` | `string` |

## Returns

`Promise`\<`ReturnsError`\<[`SupportAttachmentInfo`](../../../../index/type-aliases/SupportAttachmentInfo.md)[], `never`\>\>
