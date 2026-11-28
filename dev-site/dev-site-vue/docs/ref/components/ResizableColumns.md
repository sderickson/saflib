**@saflib/vue**

---

# ResizableColumns

Source: `components/ResizableColumns.vue`

## Props

| Name        | Type                | Default | Required | Description                                     |
| ----------- | ------------------- | ------- | -------- | ----------------------------------------------- |
| storageKey  | string \| undefined | —       | no       | localStorage key for persisted left width (px). |
| defaultLeft | number \| undefined | `220`   | no       | —                                               |
| minLeft     | number \| undefined | `140`   | no       | —                                               |
| maxLeft     | number \| undefined | `480`   | no       | —                                               |

## Slots

| Name  | Bindings     | Description |
| ----- | ------------ | ----------- |
| left  | &#123;&#125; | —           |
| right | &#123;&#125; | —           |
