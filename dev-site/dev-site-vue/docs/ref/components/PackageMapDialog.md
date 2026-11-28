**@saflib/vue**

---

# PackageMapDialog

Source: `components/PackageMapDialog.vue`

## Models

| Name       | Type    | Default | Required | Description |
| ---------- | ------- | ------- | -------- | ----------- |
| modelValue | boolean | —       | yes      | —           |

## Props

| Name           | Type                          | Default | Required | Description                                                  |
| -------------- | ----------------------------- | ------- | -------- | ------------------------------------------------------------ |
| head           | PackageGraphData \| undefined | —       | no       | —                                                            |
| base           | PackageGraphData \| undefined | —       | no       | Fork-point graph in compare mode.                            |
| loading        | boolean \| undefined          | —       | no       | —                                                            |
| initialPackage | string \| undefined           | —       | no       | Package selected in the checkout page, pre-selected on open. |

## Emits

| Name         | Payload               | Description |
| ------------ | --------------------- | ----------- |
| open-package | [packageName: string] | —           |
