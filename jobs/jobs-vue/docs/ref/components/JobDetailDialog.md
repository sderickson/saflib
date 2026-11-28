**@saflib/vue**

---

# JobDetailDialog

Source: `pages/JobDetailDialog.vue`

## Props

| Name            | Type                 | Default | Required | Description |
| --------------- | -------------------- | ------- | -------- | ----------- |
| jobId           | string \| null       | —       | yes      | —           |
| busy            | boolean \| undefined | —       | no       | —           |
| chainCancelling | boolean \| undefined | —       | no       | —           |

## Emits

| Name         | Payload                     | Description |
| ------------ | --------------------------- | ----------- |
| close        | []                          | —           |
| retry        | [id: string]                | —           |
| cancel       | [id: string]                | —           |
| cancel-chain | [originalRequestId: string] | —           |
| show-chain   | [originalRequestId: string] | —           |
