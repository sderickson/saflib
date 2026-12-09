[**@saflib/support-http**](../../index.md)

---

# lib/auto-close

## Interfaces

| Interface                                                        | Description                                                          |
| ---------------------------------------------------------------- | -------------------------------------------------------------------- |
| [SupportAutoCloseOptions](interfaces/SupportAutoCloseOptions.md) | Options for [runSupportAutoClose](functions/runSupportAutoClose.md). |

## Functions

| Function                                                | Description                                                                                                                                                                                                                                                                                                                                                  |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [runSupportAutoClose](functions/runSupportAutoClose.md) | The reminder and auto-close pass, for a daily job. Only tickets waiting on the user count: one waiting `remindAfterDays` without a reply gets a reminder (`reminder_sent_at`), and one still waiting `closeAfterDays` after that closes with `closed_by: auto`. A reply or status change clears the reminder, so the clock starts over. Returns what it did. |
