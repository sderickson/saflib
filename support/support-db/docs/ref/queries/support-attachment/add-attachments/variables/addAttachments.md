[**@saflib/support-db**](../../../../index.md)

---

# Variable: addAttachments

> `const` **addAttachments**: (`dbKey`, `params`) => `Promise`\<`ReturnsError`\<[`SupportAttachmentInfo`](../../../../index/type-aliases/SupportAttachmentInfo.md)[], [`AddAttachmentsError`](../type-aliases/AddAttachmentsError.md)\>\>

Attach files to a message on a ticket, all or none. Callers check who may
attach (the message's author) and the files' types and sizes.

## Parameters

| Parameter | Type                                                            |
| --------- | --------------------------------------------------------------- |
| `dbKey`   | `symbol`                                                        |
| `params`  | [`AddAttachmentsParams`](../interfaces/AddAttachmentsParams.md) |

## Returns

`Promise`\<`ReturnsError`\<[`SupportAttachmentInfo`](../../../../index/type-aliases/SupportAttachmentInfo.md)[], [`AddAttachmentsError`](../type-aliases/AddAttachmentsError.md)\>\>
