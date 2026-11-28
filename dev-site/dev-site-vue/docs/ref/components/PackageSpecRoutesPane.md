**@saflib/vue**

---

# PackageSpecRoutesPane

Source: `components/PackageSpecRoutesPane.vue`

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
