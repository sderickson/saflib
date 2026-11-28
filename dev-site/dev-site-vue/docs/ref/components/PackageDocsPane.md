**@saflib/vue**

---

# PackageDocsPane

Source: `components/PackageDocsPane.vue`

## Props

| Name             | Type                                                     | Default | Required | Description                                                      |
| ---------------- | -------------------------------------------------------- | ------- | -------- | ---------------------------------------------------------------- |
| subdomain        | string                                                   | —       | yes      | —                                                                |
| commitHash       | string                                                   | —       | yes      | —                                                                |
| packageDirectory | string                                                   | —       | yes      | —                                                                |
| packageName      | string                                                   | —       | yes      | —                                                                |
| productRoot      | string \| undefined                                      | —       | no       | —                                                                |
| packages         | &#123; package_name: string; directory: string; &#125;[] | —       | yes      | All analyzed packages — used to resolve cross-package doc links. |
| githubRepo       | string \| undefined                                      | —       | no       | —                                                                |
| githubRef        | string \| undefined                                      | —       | no       | Branch/tag for GitHub links (default `main`).                    |
| localRepoRoot    | string \| undefined                                      | —       | no       | —                                                                |

## Emits

| Name             | Payload                                 | Description |
| ---------------- | --------------------------------------- | ----------- |
| navigate-package | [package_name: string, docPath: string] | —           |

## Exposed

| Name    | Type                      | Description |
| ------- | ------------------------- | ----------- |
| openDoc | (path: string) =&gt; void | —           |
