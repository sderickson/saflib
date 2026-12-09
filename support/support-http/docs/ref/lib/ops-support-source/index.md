[**@saflib/support-http**](../../index.md)

---

# lib/ops-support-source

## Interfaces

| Interface                                                    | Description                                                                |
| ------------------------------------------------------------ | -------------------------------------------------------------------------- |
| [OpsSupportAuthorShape](interfaces/OpsSupportAuthorShape.md) | The token writing a draft or note (`@saflib/ops-http`'s OpsSupportAuthor). |

## Functions

| Function                                          | Description                                                                                                                                                                                                                                                                                                                                 |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [opsSupportSource](functions/opsSupportSource.md) | Support tickets for the ops API (`createOpsRouter({ support })`): agents list and read tickets (user-written content under `untrusted`), draft replies and post staff notes, recorded as `ops_token:<id>` under the token's name. Same shape as `@saflib/ops-http`'s `OpsSupportSource`; ops doesn't depend on support, nor support on ops. |
