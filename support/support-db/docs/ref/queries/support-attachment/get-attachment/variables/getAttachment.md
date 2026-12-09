[**@saflib/support-db**](../../../../index.md)

---

# Variable: getAttachment

> `const` **getAttachment**: (`dbKey`, `ticketId`, `attachmentId`) => `Promise`\<`ReturnsError`\<[`SupportAttachmentEntity`](../../../../index/interfaces/SupportAttachmentEntity.md), [`SupportAttachmentNotFoundError`](../../../../index/classes/SupportAttachmentNotFoundError.md)\>\>

One attachment with its bytes, only if it's on the given ticket.

## Parameters

| Parameter      | Type     |
| -------------- | -------- |
| `dbKey`        | `symbol` |
| `ticketId`     | `string` |
| `attachmentId` | `string` |

## Returns

`Promise`\<`ReturnsError`\<[`SupportAttachmentEntity`](../../../../index/interfaces/SupportAttachmentEntity.md), [`SupportAttachmentNotFoundError`](../../../../index/classes/SupportAttachmentNotFoundError.md)\>\>
