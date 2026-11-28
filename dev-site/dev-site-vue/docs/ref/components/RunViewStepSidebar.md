**@saflib/vue**

---

# RunViewStepSidebar

Source: `components/run-view/RunViewStepSidebar.vue`

## Props

| Name      | Type                                                                     | Default | Required | Description |
| --------- | ------------------------------------------------------------------------ | ------- | -------- | ----------- |
| items     | SidebarItem[]                                                            | —       | yes      | —           |
| stepClass | (step: &#123; index: number; &#125;) =&gt; Record&lt;string, boolean&gt; | —       | yes      | —           |

## Emits

| Name           | Payload         | Description |
| -------------- | --------------- | ----------- |
| select-step    | [index: number] | —           |
| select-message | [seq: number]   | —           |
