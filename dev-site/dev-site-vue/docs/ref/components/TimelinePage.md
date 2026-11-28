**@saflib/vue**

---

# TimelinePage

Source: `pages/TimelinePage.vue`

## Props

| Name        | Type                                       | Default | Required | Description                                                                 |
| ----------- | ------------------------------------------ | ------- | -------- | --------------------------------------------------------------------------- |
| subdomain   | string                                     | —       | yes      | —                                                                           |
| hubPath     | string \| undefined                        | `"/"`   | no       | —                                                                           |
| detailPath  | ((hash: string) =&gt; string) \| undefined | —       | no       | Optional Vue Router path builder for detail links.                          |
| comparePath | ((hash: string) =&gt; string) \| undefined | —       | no       | Optional Vue Router path builder for compare links (hash as the "to" side). |
