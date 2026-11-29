[**@saflib/ops-vue**](../../../index.md)

---

# Function: useAdminBadges()

> **useAdminBadges**(): `ComputedRef`\<\{ `attention`: `number`; `attentionBad`: `boolean`; `firingAlerts`: `number`; `newIssues`: `number`; `tiles`: `Record`\<`string`, `number`\>; \}\>

Sidebar badge counts from the Overview's digest (the same cached query, so
no extra requests): how many things need attention, new issues, firing
alerts, and the
leading number of any tile that isn't ok (e.g. "3 awaiting reply" → 3) by
tile key.

## Returns

`ComputedRef`\<\{ `attention`: `number`; `attentionBad`: `boolean`; `firingAlerts`: `number`; `newIssues`: `number`; `tiles`: `Record`\<`string`, `number`\>; \}\>
