**@saflib/vue**

---

# PlanFileContent

Source: `components/PlanFileContent.vue`

## Props

| Name     | Type                 | Default | Required | Description                                                                                             |
| -------- | -------------------- | ------- | -------- | ------------------------------------------------------------------------------------------------------- |
| filePath | string               | —       | yes      | —                                                                                                       |
| kind     | "text" \| "markdown" | —       | yes      | `.md` renders through `marked`; anything else (the "render as plain text" catch-all) shows raw content. |
