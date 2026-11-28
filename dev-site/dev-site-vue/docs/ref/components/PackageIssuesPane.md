**@saflib/vue**

---

# PackageIssuesPane

Source: `components/PackageIssuesPane.vue`

## Props

| Name             | Type                | Default | Required | Description |
| ---------------- | ------------------- | ------- | -------- | ----------- |
| subdomain        | string              | —       | yes      | —           |
| commitHash       | string              | —       | yes      | —           |
| packageName      | string              | —       | yes      | —           |
| packageDirectory | string              | —       | yes      | —           |
| productRoot      | string \| undefined | —       | no       | —           |
| githubRepo       | string \| undefined | —       | no       | —           |
| githubRef        | string \| undefined | —       | no       | —           |
| localRepoRoot    | string \| undefined | —       | no       | —           |

## Exposed

| Name       | Type   | Description |
| ---------- | ------ | ----------- |
| issueCount | number | —           |
