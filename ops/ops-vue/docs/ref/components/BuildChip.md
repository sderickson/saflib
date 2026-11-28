**@saflib/ops-vue**

---

# BuildChip

Which build is running: the deployment ("prod", "dev", or its name) and the product's commit, linking to that commit; the tooltip adds saflib's commit. Put it in the admin layout's app bar so anyone looking at the admin knows what's deployed. Commit info comes from the build (`getGitHashes`), so it reads "unknown" in a dev server that wasn't built with it.

```ts
import BuildChip from "@saflib/ops-vue/components/BuildChip.vue";
```

Source: `components/BuildChip.vue`

## Props

| Name  | Type                       | Default | Required | Description                                                                        |
| ----- | -------------------------- | ------- | -------- | ---------------------------------------------------------------------------------- |
| repos | BuildRepoUrls \| undefined | —       | no       | Where each repo's commits live, for the links; saflib defaults to its public repo. |
