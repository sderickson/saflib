[**@saflib/errors-db**](../index.md)

---

# index

## Classes

| Class                                                 | Description            |
| ----------------------------------------------------- | ---------------------- |
| [IssueNotFoundError](classes/IssueNotFoundError.md)   | No issue with that id. |
| [IssuesDatabaseError](classes/IssuesDatabaseError.md) | -                      |

## Interfaces

| Interface                                                      | Description                                                                                        |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| [FoundOccurrence](interfaces/FoundOccurrence.md)               | -                                                                                                  |
| [IssueGroup](interfaces/IssueGroup.md)                         | -                                                                                                  |
| [IssueOccurrence](interfaces/IssueOccurrence.md)               | A recent sample of an issue (the newest N per group are kept). All text is redacted and untrusted. |
| [ListIssuesParams](interfaces/ListIssuesParams.md)             | -                                                                                                  |
| [RecordOccurrenceInput](interfaces/RecordOccurrenceInput.md)   | -                                                                                                  |
| [RecordOccurrenceResult](interfaces/RecordOccurrenceResult.md) | -                                                                                                  |
| [RedactionEventLike](interfaces/RedactionEventLike.md)         | Shape of `@saflib/node-log-db`'s `onRedaction` event (kept structural to avoid the dependency).    |

## Type Aliases

| Type Alias                                                     | Description                                                                                  |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| [GetIssueResult](type-aliases/GetIssueResult.md)               | -                                                                                            |
| [IssueKind](type-aliases/IssueKind.md)                         | Where an issue came from: server exceptions, browser errors, CSP reports, leaking log lines. |
| [IssueLevel](type-aliases/IssueLevel.md)                       | -                                                                                            |
| [IssueStatus](type-aliases/IssueStatus.md)                     | -                                                                                            |
| [IssueWithWindow](type-aliases/IssueWithWindow.md)             | -                                                                                            |
| [ListIssuesResult](type-aliases/ListIssuesResult.md)           | -                                                                                            |
| [ListOccurrencesResult](type-aliases/ListOccurrencesResult.md) | -                                                                                            |
| [SetIssueStatusParams](type-aliases/SetIssueStatusParams.md)   | -                                                                                            |
| [SetIssueStatusResult](type-aliases/SetIssueStatusResult.md)   | -                                                                                            |

## Variables

| Variable                                                      | Description                                                                                                                                                                                               |
| ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [getIssue](variables/getIssue.md)                             | -                                                                                                                                                                                                         |
| [issueLevels](variables/issueLevels.md)                       | -                                                                                                                                                                                                         |
| [issuesDb](variables/issuesDb.md)                             | For managing connections to the issues database.                                                                                                                                                          |
| [issueStatuses](variables/issueStatuses.md)                   | `open` and `regressed` need attention. A new occurrence of a `resolved` issue makes it `regressed`; an `ignored` issue reopens when `ignored_until` has passed (or stays ignored forever when it's null). |
| [listIssues](variables/listIssues.md)                         | -                                                                                                                                                                                                         |
| [listOccurrences](variables/listOccurrences.md)               | Newest first.                                                                                                                                                                                             |
| [OCCURRENCES\_PER\_ISSUE](variables/OCCURRENCES_PER_ISSUE.md) | Occurrences kept per issue (newest).                                                                                                                                                                      |
| [setIssueStatus](variables/setIssueStatus.md)                 | Triage: resolve, ignore (optionally until a time), or reopen.                                                                                                                                             |

## Functions

| Function                                                                  | Description                                                                                                                                                                                                                                                                                        |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [computeFingerprint](functions/computeFingerprint.md)                     | How occurrences group into issues: an explicit fingerprint if given; else the error name plus our top stack frames; else (no useful stack, typical for warnings) the message's shape.                                                                                                              |
| [createIssueCollector](functions/createIssueCollector.md)                 | A node error collector (`addErrorCollector`) that records `warning`, `error` and `fatal` reports as issues. Runs alongside any vendor collector (e.g. Sentry). Never throws into the reporter.                                                                                                     |
| [createRedactionIssueRecorder](functions/createRedactionIssueRecorder.md) | Turns log redactions into `warn` issues (`log.redaction:<kind>:<template>`) so a log call that leaks secrets or PII gets fixed. Throttled per issue (default once a minute), since a leaking call usually fires on every request. Pass the result as the persistent log transport's `onRedaction`. |
| [currentVersion](functions/currentVersion.md)                             | The running build, for first/last-seen versions.                                                                                                                                                                                                                                                   |
| [diagnosticProbeOf](functions/diagnosticProbeOf.md)                       | The probe id of a diagnostics test signal's message, if it is one.                                                                                                                                                                                                                                 |
| [errorNameFromStack](functions/errorNameFromStack.md)                     | `TypeError` from `TypeError: x is undefined`, for stacks without an Error object.                                                                                                                                                                                                                  |
| [findOccurrenceContaining](functions/findOccurrenceContaining.md)         | The newest occurrence since `since` whose message, fields or stack contain `text` (a Diagnostics tag), matched literally, or null.                                                                                                                                                                 |
| [inAppFrames](functions/inAppFrames.md)                                   | Our own frames, innermost first, normalized.                                                                                                                                                                                                                                                       |
| [isDiagnosticIssueTitle](functions/isDiagnosticIssueTitle.md)             | Whether an issue came from a Diagnostics self-test: its title is a tagged message, or (for CSP probes) names the `diag-<runId>.invalid` host. These show in Issues like any other but never notify, and "Clear test signals" resolves them.                                                        |
| [pruneIssues](functions/pruneIssues.md)                                   | Drop hourly counts older than `countsDays` (default 30), and closed issues (resolved/ignored) not seen for `closedDays` (default 90) with their data. Open and regressed issues are kept regardless of age.                                                                                        |
| [recordOccurrence](functions/recordOccurrence.md)                         | Record one occurrence: redact it, find or create its issue, apply status transitions (resolved → regressed; expired ignore → open), keep the newest occurrences, and bump the hourly count. Synchronous (one transaction) so error collectors can call it inline. Never logs.                      |
| [resolveDiagnosticIssues](functions/resolveDiagnosticIssues.md)           | Resolve every open or regressed Diagnostics test issue. Returns how many.                                                                                                                                                                                                                          |
| [startIssueRetention](functions/startIssueRetention.md)                   | Run [pruneIssues](functions/pruneIssues.md) periodically (default hourly). Returns a stop function.                                                                                                                                                                                                |
