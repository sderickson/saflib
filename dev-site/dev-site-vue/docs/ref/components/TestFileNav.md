**@saflib/vue**

---

# TestFileNav

Source: `components/TestFileNav.vue`

## Props

| Name              | Type                 | Default | Required | Description                                                                                                                       |
| ----------------- | -------------------- | ------- | -------- | --------------------------------------------------------------------------------------------------------------------------------- |
| nodes             | TestFileNavNode[]    | —       | yes      | —                                                                                                                                 |
| selected          | TestScope            | —       | yes      | —                                                                                                                                 |
| collapseDirsUnder | string \| undefined  | —       | no       | Dirs nested under this path (e.g. `handlers/matters`) are collapsible and start collapsed. The root folder itself stays expanded. |
| vueBundles        | boolean \| undefined | —       | no       | Match selected stems using Vue companion grouping.                                                                                |

## Emits

| Name   | Payload                                                                                                  | Description |
| ------ | -------------------------------------------------------------------------------------------------------- | ----------- |
| select | [scope: &#123; kind: "dir"; localPath: string; &#125; \| &#123; kind: "file"; localPath: string; &#125;] | —           |
