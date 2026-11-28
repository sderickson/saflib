**@saflib/vue**

---

# RunViewPreviewPane

Source: `components/run-view/RunViewPreviewPane.vue`

## Props

| Name               | Type                                                                                                 | Default | Required | Description |
| ------------------ | ---------------------------------------------------------------------------------------------------- | ------- | -------- | ----------- |
| previewShown       | boolean                                                                                              | —       | yes      | —           |
| previewPending     | boolean                                                                                              | —       | yes      | —           |
| previewError       | string \| undefined                                                                                  | —       | no       | —           |
| previewDataReady   | boolean                                                                                              | —       | yes      | —           |
| mechanicalFailures | &#123; kind: string; workflow_id: string; step_index: number; reason?: string \| undefined; &#125;[] | —       | yes      | —           |
| previewFiles       | PreviewFile[]                                                                                        | —       | yes      | —           |

## Emits

| Name          | Payload | Description |
| ------------- | ------- | ----------- |
| open-preview  | []      | —           |
| close-preview | []      | —           |
