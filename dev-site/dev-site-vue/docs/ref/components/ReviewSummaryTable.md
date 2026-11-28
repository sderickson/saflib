**@saflib/vue**

---

# ReviewSummaryTable

Source: `components/review/ReviewSummaryTable.vue`

## Props

| Name     | Type                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Default | Required | Description |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | -------- | ----------- |
| packages | &#123; package_name: string; directory: string; kind: string; description: string \| null; change: "added" \| "removed" \| "changed"; counts: &#123; interface: &#123; added: number; changed: number; removed: number; moved: number; &#125;; data_model: &#123; added: number; changed: number; removed: number; moved: number; &#125;; docs: &#123; added: number; changed: number; removed: number; moved: number; &#125;; internals: &#123; added: number; changed: number; removed: number; moved: number; &#125;; behaviors: &#123; added: number; changed: number; removed: number; moved: number; &#125;; dependencies: &#123; added: number; changed: number; removed: number; moved: number; &#125;; &#125;; files: &#123; changed: number; added_lines: number; removed_lines: number; &#125;; violations: number; doc_findings: string[]; symbol_doc_findings: number; used_by_base: boolean \| null; &#125;[] | —       | yes      | —           |

## Emits

| Name   | Payload               | Description |
| ------ | --------------------- | ----------- |
| select | [packageName: string] | —           |
