[**@saflib/node-log-db**](../index.md)

---

# index

## Classes

| Class                                                       | Description                                                                                                                                                                                                           |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [PersistentLogTransport](classes/PersistentLogTransport.md) | Winston transport that persists redacted log lines to `node-log-db`. Never blocks or fails the caller: lines are queued and written in batches on a timer; when the queue is full, new lines are dropped and counted. |

## Interfaces

| Interface                                                                    | Description                                                                                                                                                                                           |
| ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [ListLogGroupsParams](interfaces/ListLogGroupsParams.md)                     | -                                                                                                                                                                                                     |
| [ListLogsParams](interfaces/ListLogsParams.md)                               | -                                                                                                                                                                                                     |
| [ListTemplatesParams](interfaces/ListTemplatesParams.md)                     | -                                                                                                                                                                                                     |
| [LogEntry](interfaces/LogEntry.md)                                           | One persisted log line, already redacted. `message` and `fields` can still contain text that originated outside the app (paths, error messages), so readers must treat them as untrusted.             |
| [LogGroup](interfaces/LogGroup.md)                                           | -                                                                                                                                                                                                     |
| [LogGroupRequestLine](interfaces/LogGroupRequestLine.md)                     | The `http` line a request group ends with: method, route and outcome.                                                                                                                                 |
| [LogLineInput](interfaces/LogLineInput.md)                                   | One log line to persist, before redaction. The transport builds these from Winston's `info`; `ingestLogLines` takes them from outside the process (platform services' logs, posted by a log shipper). |
| [LogTemplate](interfaces/LogTemplate.md)                                     | A normalized message shape. A template first seen recently is a "new behavior" worth a look.                                                                                                          |
| [PersistentLogTransportOptions](interfaces/PersistentLogTransportOptions.md) | -                                                                                                                                                                                                     |
| [PruneResult](interfaces/PruneResult.md)                                     | -                                                                                                                                                                                                     |
| [RedactionEvent](interfaces/RedactionEvent.md)                               | -                                                                                                                                                                                                     |
| [RetentionOptions](interfaces/RetentionOptions.md)                           | -                                                                                                                                                                                                     |

## Type Aliases

| Type Alias                                                         | Description |
| ------------------------------------------------------------------ | ----------- |
| [CountActiveUsersResult](type-aliases/CountActiveUsersResult.md)   | -           |
| [CountLogsByLevelResult](type-aliases/CountLogsByLevelResult.md)   | -           |
| [ListLogGroupsResult](type-aliases/ListLogGroupsResult.md)         | -           |
| [ListLogsResult](type-aliases/ListLogsResult.md)                   | -           |
| [ListTemplatesResult](type-aliases/ListTemplatesResult.md)         | -           |
| [LogContextKind](type-aliases/LogContextKind.md)                   | -           |
| [LogLevel](type-aliases/LogLevel.md)                               | -           |
| [TemplateWithWindowCount](type-aliases/TemplateWithWindowCount.md) | -           |

## Variables

| Variable                                          | Description                                                                                                                                                                                                                                                                                                  |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [countActiveUsers](variables/countActiveUsers.md) | Distinct signed-in users with a persisted log line since `since`: a rough "is anyone using it" count (users whose requests logged nothing at info or above aren't counted).                                                                                                                                  |
| [countLogsByLevel](variables/countLogsByLevel.md) | Lines per level since `since`, e.g. `{ error: 3, warn: 12, info: 900 }`.                                                                                                                                                                                                                                     |
| [listLogGroups](variables/listLogGroups.md)       | Log lines grouped by what they belong to (a request, job delivery, cron tick or process start), newest group first. Filters pick which groups to show; counts and the title are over all of a group's lines. Lines with no context come back as single-line groups. Keyset pagination on the newest line id. |
| [listLogs](variables/listLogs.md)                 | Newest first; keyset pagination on id.                                                                                                                                                                                                                                                                       |
| [listTemplates](variables/listTemplates.md)       | Templates active in the window, busiest first.                                                                                                                                                                                                                                                               |
| [logContextKinds](variables/logContextKinds.md)   | What a line belongs to, so lines from one request, job delivery, cron tick or process startup can be grouped. Lines outside all of those have none.                                                                                                                                                          |
| [logEntries](variables/logEntries.md)             | -                                                                                                                                                                                                                                                                                                            |
| [logLevels](variables/logLevels.md)               | Winston npm levels, most to least severe; `level_num` is the index.                                                                                                                                                                                                                                          |
| [logsDb](variables/logsDb.md)                     | For managing connections to the logs database.                                                                                                                                                                                                                                                               |
| [logTemplates](variables/logTemplates.md)         | -                                                                                                                                                                                                                                                                                                            |

## Functions

| Function                                                                  | Description                                                                                                                                                                                                                             |
| ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [createPersistentLogTransport](functions/createPersistentLogTransport.md) | -                                                                                                                                                                                                                                       |
| [getLogsDbPath](functions/getLogsDbPath.md)                               | The logs DB's file path, or null when it's in memory (tests).                                                                                                                                                                           |
| [ingestLogLines](functions/ingestLogLines.md)                             | Persists lines that came from outside this process (a platform service's logs, posted by the log shipper): redacted and templated like the app's own, written at once. Retention is the transport's job. Returns how many were written. |
| [normalizeTemplate](functions/normalizeTemplate.md)                       | -                                                                                                                                                                                                                                       |
| [pruneLogs](functions/pruneLogs.md)                                       | Apply age and size limits. Synchronous; deletes in batches.                                                                                                                                                                             |
| [templateHash](functions/templateHash.md)                                 | Stable short id for a template within a service.                                                                                                                                                                                        |
| [toFtsQuery](functions/toFtsQuery.md)                                     | Quote each word so user text is matched literally and can't use (or break) FTS5 query syntax: `foo "bar` → `"foo" """bar"`.                                                                                                             |
| [usedBytes](functions/usedBytes.md)                                       | Bytes in use: pages minus free pages. Deleting rows frees pages for reuse without shrinking the file, so this (not the file size) is what the cap measures.                                                                             |
