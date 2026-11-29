[**@saflib/ops-http**](../../index.md)

---

# Interface: EmailSenderLike

Anything with `sendEmail` (e.g. `@saflib/email-service`'s EmailService).

## Methods

### sendEmail()

> **sendEmail**(`options`): `Promise`\<`unknown`\>

#### Parameters

| Parameter         | Type                                                                             |
| ----------------- | -------------------------------------------------------------------------------- |
| `options`         | \{ `from`: `string`; `subject`: `string`; `text`: `string`; `to`: `string`[]; \} |
| `options.from`    | `string`                                                                         |
| `options.subject` | `string`                                                                         |
| `options.text`    | `string`                                                                         |
| `options.to`      | `string`[]                                                                       |

#### Returns

`Promise`\<`unknown`\>
