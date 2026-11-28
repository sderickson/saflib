**@saflib/vue**

---

# PackageDirTree

Source: `components/PackageDirTree.vue`

## Props

| Name                | Type                 | Default | Required | Description                                                                 |
| ------------------- | -------------------- | ------- | -------- | --------------------------------------------------------------------------- |
| nodes               | PackageDirNode[]     | —       | yes      | —                                                                           |
| selectedPackageName | string \| undefined  | —       | no       | —                                                                           |
| dirFocusEnabled     | boolean \| undefined | —       | no       | When set, directory rows are clickable to focus a compare scope.            |
| focusedDirPath      | string \| undefined  | —       | no       | Package-directory-relative path (matches `dir:` node ids), e.g. `products`. |

## Emits

| Name      | Payload                                | Description |
| --------- | -------------------------------------- | ----------- |
| select    | [package_name: string]                 | —           |
| focus-dir | [packageDirectoryRelativePath: string] | —           |
