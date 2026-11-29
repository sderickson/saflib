[**@saflib/ory-kratos-spa**](../index.md)

---

# configureAuthApp

## Interfaces

| Interface                                                        | Description |
| ---------------------------------------------------------------- | ----------- |
| [AuthAppConfig](interfaces/AuthAppConfig.md)                     | -           |
| [ConfigureAuthAppOptions](interfaces/ConfigureAuthAppOptions.md) | -           |

## Variables

| Variable                                                       | Description |
| -------------------------------------------------------------- | ----------- |
| [AUTH\_APP\_CONFIG](variables/AUTH_APP_CONFIG.md)              | -           |
| [AUTH\_ON\_BEFORE\_LOGOUT](variables/AUTH_ON_BEFORE_LOGOUT.md) | -           |

## Functions

| Function                                                    | Description                                                                                                                                                  |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [configureAuthApp](functions/configureAuthApp.md)           | Call once from the auth shell (e.g. `AuthApp.vue`) to provide options for nested Kratos pages, including post-auth, post-register, and logged-out root URLs. |
| [useAuthAppConfig](functions/useAuthAppConfig.md)           | -                                                                                                                                                            |
| [useAuthOnBeforeLogout](functions/useAuthOnBeforeLogout.md) | Optional host callback to run before Kratos browser logout.                                                                                                  |
