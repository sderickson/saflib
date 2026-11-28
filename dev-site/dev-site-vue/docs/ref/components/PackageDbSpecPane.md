**@saflib/vue**

---

# PackageDbSpecPane

Source: `components/PackageDbSpecPane.vue`

## Models

| Name  | Type                   | Default                             | Required | Description |
| ----- | ---------------------- | ----------------------------------- | -------- | ----------- |
| scope | TestScope \| undefined | `&amp;#123; kind: "all" &amp;#125;` | no       | —           |

## Props

| Name             | Type                      | Default | Required | Description |
| ---------------- | ------------------------- | ------- | -------- | ----------- |
| subdomain        | string                    | —       | yes      | —           |
| commitHash       | string                    | —       | yes      | —           |
| compareFromHash  | string \| undefined       | —       | no       | —           |
| pathRenames      | PathRename[] \| undefined | —       | no       | —           |
| packageName      | string                    | —       | yes      | —           |
| packageDirectory | string                    | —       | yes      | —           |
| productRoot      | string                    | —       | yes      | —           |
| githubRepo       | string \| undefined       | —       | no       | —           |
| githubRef        | string \| undefined       | —       | no       | —           |
| localRepoRoot    | string \| undefined       | —       | no       | —           |

## Emits

| Name      | Payload | Description |
| --------- | ------- | ----------- |
| open-diff | []      | —           |
