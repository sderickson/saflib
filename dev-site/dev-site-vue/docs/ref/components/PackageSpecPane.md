**@saflib/vue**

---

# PackageSpecPane

Source: `components/PackageSpecPane.vue`

## Models

| Name  | Type                   | Default                             | Required | Description                                |
| ----- | ---------------------- | ----------------------------------- | -------- | ------------------------------------------ |
| scope | TestScope \| undefined | `&amp;#123; kind: "all" &amp;#125;` | no       | Controlled Spec scope (from checkout URL). |

## Props

| Name             | Type                      | Default | Required | Description                                         |
| ---------------- | ------------------------- | ------- | -------- | --------------------------------------------------- |
| subdomain        | string                    | —       | yes      | —                                                   |
| commitHash       | string                    | —       | yes      | —                                                   |
| compareFromHash  | string \| undefined       | —       | no       | Merge-base commit when Checkout compare mode is on. |
| pathRenames      | PathRename[] \| undefined | —       | no       | —                                                   |
| packageName      | string                    | —       | yes      | —                                                   |
| packageDirectory | string                    | —       | yes      | —                                                   |
| productRoot      | string \| undefined       | —       | no       | —                                                   |
| githubRepo       | string \| undefined       | —       | no       | —                                                   |
| githubRef        | string \| undefined       | —       | no       | Branch/tag for GitHub links (default `main`).       |
| localRepoRoot    | string \| undefined       | —       | no       | —                                                   |

## Emits

| Name      | Payload | Description |
| --------- | ------- | ----------- |
| open-diff | []      | —           |
