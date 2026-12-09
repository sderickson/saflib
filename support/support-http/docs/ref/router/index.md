[**@saflib/support-http**](../index.md)

---

# router

## Interfaces

| Interface                                                  | Description                                                          |
| ---------------------------------------------------------- | -------------------------------------------------------------------- |
| [SupportRouterOptions](interfaces/SupportRouterOptions.md) | Options for [createSupportRouter](functions/createSupportRouter.md). |

## Functions

| Function                                                | Description                                                                                                                                                                                            |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [createSupportApp](functions/createSupportApp.md)       | A standalone app serving only the support routes, for tests.                                                                                                                                           |
| [createSupportRouter](functions/createSupportRouter.md) | The support routes: `/support/*` for the signed-in user's own tickets and `/admin/support/*` for site admins answering them. Other paths fall through, so mount it beside the product's other routers. |
