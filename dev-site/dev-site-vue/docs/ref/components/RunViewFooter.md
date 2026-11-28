**@saflib/vue**

---

# RunViewFooter

Source: `components/run-view/RunViewFooter.vue`

## Models

| Name          | Type    | Default | Required | Description |
| ------------- | ------- | ------- | -------- | ----------- |
| extraPrompt   | string  | —       | yes      | —           |
| directMessage | string  | —       | yes      | —           |
| resetOpen     | boolean | —       | yes      | —           |
| gotoOpen      | boolean | —       | yes      | —           |

## Props

| Name                      | Type                                                     | Default | Required | Description                                                         |
| ------------------------- | -------------------------------------------------------- | ------- | -------- | ------------------------------------------------------------------- |
| runId                     | string \| undefined                                      | —       | no       | —                                                                   |
| run                       | &#123; status?: string \| undefined; &#125; \| undefined | —       | no       | —                                                                   |
| pauseMessage              | string                                                   | —       | yes      | —                                                                   |
| failureMessage            | string                                                   | —       | yes      | —                                                                   |
| wasCancelled              | boolean                                                  | —       | yes      | —                                                                   |
| isAdvancing               | boolean                                                  | —       | yes      | —                                                                   |
| isOtherRunActive          | boolean                                                  | —       | yes      | —                                                                   |
| isActiveRun               | boolean                                                  | —       | yes      | —                                                                   |
| autoMode                  | string                                                   | —       | yes      | —                                                                   |
| agentMessagePending       | boolean                                                  | —       | yes      | —                                                                   |
| agentMessageError         | string \| undefined                                      | —       | no       | —                                                                   |
| agentMessageBlockedReason | string \| undefined                                      | —       | no       | Set while another agent turn is in flight anywhere; blocks sending. |
| createPending             | boolean                                                  | —       | yes      | —                                                                   |
| createError               | string \| undefined                                      | —       | no       | —                                                                   |
| cancelPending             | boolean                                                  | —       | yes      | —                                                                   |
| gotoPending               | boolean                                                  | —       | yes      | —                                                                   |
| gotoTreeLoading           | boolean                                                  | —       | yes      | —                                                                   |
| gotoTreeError             | string \| undefined                                      | —       | no       | —                                                                   |
| gotoError                 | string \| undefined                                      | —       | no       | —                                                                   |
| gotoTree                  | FlatStepTreeNode[]                                       | —       | yes      | —                                                                   |
| volume                    | number                                                   | —       | yes      | —                                                                   |
| muted                     | boolean                                                  | —       | yes      | —                                                                   |
| volumeIcon                | string                                                   | —       | yes      | —                                                                   |

## Emits

| Name          | Payload                                                                              | Description |
| ------------- | ------------------------------------------------------------------------------------ | ----------- |
| init          | []                                                                                   | —           |
| continue      | [options: &#123; revert?: boolean \| undefined; skip?: boolean \| undefined; &#125;] | —           |
| send-direct   | []                                                                                   | —           |
| open-reset    | []                                                                                   | —           |
| confirm-reset | []                                                                                   | —           |
| open-goto     | []                                                                                   | —           |
| goto-path     | [path: string]                                                                       | —           |
| stop          | []                                                                                   | —           |
| play-step     | []                                                                                   | —           |
| play-workflow | []                                                                                   | —           |
| play-plan     | []                                                                                   | —           |
| toggle-mute   | []                                                                                   | —           |
| volume-change | [value: number]                                                                      | —           |
