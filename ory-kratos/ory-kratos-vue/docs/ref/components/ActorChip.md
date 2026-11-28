**@saflib/ory-kratos-vue**

---

# ActorChip

Who did something when it wasn't a person: a cron job, an ops token, a webhook, a background job or the system itself. A square icon and a label, sized to sit where a `UserRef` would (actor columns in the audit log, jobs and cron runs), so a machine is never mistaken for a person. Use `iconOnly` in narrow columns.

```ts
import ActorChip from "@saflib/ory-kratos-vue/components/ActorChip.vue";
```

Source: `components/ActorChip.vue`

## Props

| Name     | Type                 | Default | Required | Description                                                         |
| -------- | -------------------- | ------- | -------- | ------------------------------------------------------------------- |
| kind     | ActorKind            | —       | yes      | What kind of non-human actor this is.                               |
| label    | string \| undefined  | —       | no       | Which one, e.g. the cron job or token name.                         |
| title    | string \| undefined  | —       | no       | Extra detail on hover, e.g. "enabled by …".                         |
| iconOnly | boolean \| undefined | —       | no       | Just the icon (narrow columns); the label moves to the hover title. |
