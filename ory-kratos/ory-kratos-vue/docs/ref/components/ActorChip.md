**@saflib/vue**

---

# ActorChip

Source: `components/ActorChip.vue`

## Props

| Name     | Type                 | Default | Required | Description                                                         |
| -------- | -------------------- | ------- | -------- | ------------------------------------------------------------------- |
| kind     | ActorKind            | —       | yes      | What kind of non-human actor this is.                               |
| label    | string \| undefined  | —       | no       | Which one, e.g. the cron job or token name.                         |
| title    | string \| undefined  | —       | no       | Extra detail on hover, e.g. "enabled by …".                         |
| iconOnly | boolean \| undefined | —       | no       | Just the icon (narrow columns); the label moves to the hover title. |
