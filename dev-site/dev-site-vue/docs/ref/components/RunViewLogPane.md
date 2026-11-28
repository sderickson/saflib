**@saflib/vue**

---

# RunViewLogPane

Source: `components/run-view/RunViewLogPane.vue`

## Props

| Name                 | Type                                 | Default | Required | Description                                                               |
| -------------------- | ------------------------------------ | ------- | -------- | ------------------------------------------------------------------------- |
| logsPrunedAt         | string \| null                       | —       | yes      | When this run's logs were deleted for age, if they were.                  |
| showJumpToLatest     | boolean                              | —       | yes      | Not pinned to the live bottom (scrolled up, or viewing a step's history). |
| showRunningIndicator | boolean                              | —       | yes      | The agent is working and the loaded window ends at the newest log.        |
| logItems             | LogItem[]                            | —       | yes      | —                                                                         |
| loadingOlder         | boolean                              | —       | yes      | —                                                                         |
| loadingNewer         | boolean                              | —       | yes      | —                                                                         |
| stickyAgentInput     | boolean                              | —       | yes      | —                                                                         |
| itemKey              | (item: LogItem) =&gt; string         | —       | yes      | —                                                                         |
| stepIndex            | (item: LogItem) =&gt; number \| null | —       | yes      | —                                                                         |
| seq                  | (item: LogItem) =&gt; number         | —       | yes      | —                                                                         |
| isLastAgentInput     | (item: LogItem) =&gt; boolean        | —       | yes      | —                                                                         |
| onScroll             | () =&gt; void                        | —       | yes      | —                                                                         |
| onRootRef            | VNodeRef                             | —       | yes      | —                                                                         |

## Emits

| Name        | Payload | Description |
| ----------- | ------- | ----------- |
| return-live | []      | —           |
