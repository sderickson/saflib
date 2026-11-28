[**@saflib/ory-kratos-vue**](../../index.md)

---

# lib/user-links

## Interfaces

| Interface                            | Description                                                                |
| ------------------------------------ | -------------------------------------------------------------------------- |
| [UserLinks](interfaces/UserLinks.md) | Where a person's pages live in this admin app; each returns a router path. |

## Functions

| Function                                              | Description                                                                                                                                                                   |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [configureUserLinks](functions/configureUserLinks.md) | Call once at admin startup so `UserRef` hover cards link to a person's pages: their user page, audit log, server logs and the jobs they started. Links left out aren't shown. |
| [getUserLinks](functions/getUserLinks.md)             | The links `configureUserLinks` set (UserRef's hover card reads them).                                                                                                         |
