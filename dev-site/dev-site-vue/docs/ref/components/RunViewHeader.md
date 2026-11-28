**@saflib/vue**

---

# RunViewHeader

Source: `components/run-view/RunViewHeader.vue`

## Props

| Name             | Type                | Default | Required | Description                                                           |
| ---------------- | ------------------- | ------- | -------- | --------------------------------------------------------------------- |
| runId            | string \| undefined | —       | no       | —                                                                     |
| runClock         | string \| undefined | —       | no       | —                                                                     |
| currentStepIndex | number \| undefined | —       | no       | —                                                                     |
| statusVisual     | RunStatusVisual     | —       | yes      | —                                                                     |
| canSeeChanges    | boolean             | —       | yes      | Run started inside a git repo, so there's a base commit to diff from. |

## Emits

| Name        | Payload | Description |
| ----------- | ------- | ----------- |
| see-changes | []      | —           |
