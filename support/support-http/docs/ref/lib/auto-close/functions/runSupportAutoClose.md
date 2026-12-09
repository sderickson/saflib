[**@saflib/support-http**](../../../index.md)

---

# Function: runSupportAutoClose()

> **runSupportAutoClose**(`options`): `Promise`\<\{ `closed`: `string`[]; `reminded`: `string`[]; \}\>

The reminder and auto-close pass, for a daily job. Only tickets waiting
on the user count: one waiting `remindAfterDays` without a reply gets a
reminder (`reminder_sent_at`), and one still waiting `closeAfterDays`
after that closes with `closed_by: auto`. A reply or status change clears
the reminder, so the clock starts over. Returns what it did.

## Parameters

| Parameter | Type                                                                  |
| --------- | --------------------------------------------------------------------- |
| `options` | [`SupportAutoCloseOptions`](../interfaces/SupportAutoCloseOptions.md) |

## Returns

`Promise`\<\{ `closed`: `string`[]; `reminded`: `string`[]; \}\>
