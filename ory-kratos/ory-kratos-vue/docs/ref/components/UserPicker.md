**@saflib/ory-kratos-vue**

---

# UserPicker

Pick a user by name, email or id: the same search as the Users page, a page of matches as you type, each shown as a `UserRef`. `v-model` is the user's id (or null). Use it for "filter by user" on admin pages (the audit log and jobs use it).

```ts
import UserPicker from "@saflib/ory-kratos-vue/components/UserPicker.vue";
```

Source: `components/UserPicker.vue`

## Models

| Name       | Type                        | Default | Required | Description                                    |
| ---------- | --------------------------- | ------- | -------- | ---------------------------------------------- |
| modelValue | string \| null \| undefined | —       | no       | The picked user's Kratos identity id, or null. |

## Props

| Name  | Type                | Default | Required | Description                           |
| ----- | ------------------- | ------- | -------- | ------------------------------------- |
| label | string \| undefined | —       | no       | The field's label; "User" by default. |
