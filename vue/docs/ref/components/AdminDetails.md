**@saflib/vue**

---

# AdminDetails

An admin detail list: labels in a muted column sized to the longest, values beside them. Put `<dt>`/`<dd>` pairs in the slot (a `<template v-for>` or `v-if` around a pair is fine); give a `<dd>` its own classes as needed.

```ts
import AdminDetails from "@saflib/vue/components/admin/AdminDetails.vue";
```

Source: `components/admin/AdminDetails.vue`

## Props

| Name   | Type                 | Default | Required | Description                                                                                     |
| ------ | -------------------- | ------- | -------- | ----------------------------------------------------------------------------------------------- |
| dense  | boolean \| undefined | —       | no       | Tighter rows and smaller text, for facts inside a table row or card.                            |
| center | boolean \| undefined | —       | no       | Center each row vertically, for values that are controls (a select, a button) rather than text. |

## Slots

| Name    | Bindings     | Description |
| ------- | ------------ | ----------- |
| default | &#123;&#125; | —           |
