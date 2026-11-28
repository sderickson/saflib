[**@saflib/dev-site-cli**](index.md)

---

# @saflib/dev-site-cli

## Interfaces

| Interface                            | Description |
| ------------------------------------ | ----------- |
| [DevLayout](interfaces/DevLayout.md) | -           |

## Type Aliases

| Type Alias                                           | Description |
| ---------------------------------------------------- | ----------- |
| [ComposeStackKind](type-aliases/ComposeStackKind.md) | -           |

## Functions

| Function                                                          | Description                                                                                   |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| [prepareDevStack](functions/prepareDevStack.md)                   | Writes dev-site.env, an empty .env if missing, and agent credential placeholders for compose. |
| [resolveComposeInvocation](functions/resolveComposeInvocation.md) | -                                                                                             |
| [resolveDevLayout](functions/resolveDevLayout.md)                 | Detect monorepo (product beside saflib/) vs saflib-repo (base/product/dev) layout.            |
| [writeDevSiteEnv](functions/writeDevSiteEnv.md)                   | Writes `dev-site.env` beside the product dev compose files.                                   |
