**@saflib/vue**

---

# ShortId

```ts
import ShortId from "@saflib/vue/components/ShortId.vue";
```

Source: `components/ShortId.vue`

## Props

| Name   | Type                | Default | Required | Description                                                                 |
| ------ | ------------------- | ------- | -------- | --------------------------------------------------------------------------- |
| id     | string              | —       | yes      | The full id. Hover shows it; click copies it.                               |
| prefix | string \| undefined | —       | no       | Type prefix: r request, j job, m matter, i issue, o org, u user, p process. |

## Emits

| Name   | Payload      | Description |
| ------ | ------------ | ----------- |
| copied | [id: string] | —           |
