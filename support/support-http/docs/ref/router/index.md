[**@saflib/support-http**](../index.md)

---

# router

## Interfaces

| Interface                                                  | Description                                                          |
| ---------------------------------------------------------- | -------------------------------------------------------------------- |
| [SupportRouterOptions](interfaces/SupportRouterOptions.md) | Options for [createSupportRouter](functions/createSupportRouter.md). |

## Functions

| Function                                                | Description                                                                                                                                                                                                                                                               |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [createSupportRouter](functions/createSupportRouter.md) | The support routes: `/support/*` for the signed-in user's own tickets and `/admin/support/*` for site admins answering them, and `POST /maintenance/support-auto-close` for the daily cron job. Other paths fall through, so mount it beside the product's other routers. |
