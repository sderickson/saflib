[**@saflib/ory-kratos-spa**](../index.md)

---

# fixtures

## Classes

| Class                                                         | Description                                                                           |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| [LoginPageFixture](classes/LoginPageFixture.md)               | Page helpers for ./Login.vue (Kratos login flow UI).                                  |
| [LogoutPageFixture](classes/LogoutPageFixture.md)             | Navigation helpers for ./LogoutAsync.vue (browser logout flow; redirects via Kratos). |
| [RegistrationPageFixture](classes/RegistrationPageFixture.md) | Page helpers for ./Registration.vue (Kratos registration flow UI).                    |
| [VerifyWallPageFixture](classes/VerifyWallPageFixture.md)     | Page helpers for ./VerifyWall.vue (unverified / verified session wall).               |

## Variables

| Variable                                                        | Description                                                                                                   |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| [loginPageFixture](variables/loginPageFixture.md)               | Playwright page fixtures for Kratos auth flows. Prefer this entry over deep `pages/.../*.fixture.ts` imports. |
| [logoutPageFixture](variables/logoutPageFixture.md)             | -                                                                                                             |
| [registrationPageFixture](variables/registrationPageFixture.md) | -                                                                                                             |
| [verifyWallPageFixture](variables/verifyWallPageFixture.md)     | -                                                                                                             |
