[**@saflib/ory-kratos-sdk**](../index.md)

---

# fakes

## Variables

| Variable                                                                  | Description                                                                                 |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| [kratosFakeHandlers](variables/kratosFakeHandlers.md)                     | -                                                                                           |
| [kratosSessionLoggedInHandler](variables/kratosSessionLoggedInHandler.md) | Override in tests so session-required loaders succeed (same URL as kratosToSessionHandler). |
| [mockLoginFlow](variables/mockLoginFlow.md)                               | Mutable login flow for MSW (post-registration sign-in).                                     |
| [mockRecoveryFlow](variables/mockRecoveryFlow.md)                         | Mutable recovery flow for MSW.                                                              |
| [mockRegistrationFlow](variables/mockRegistrationFlow.md)                 | Mutable registration flow returned by browser / get-by-id handlers.                         |
| [mockSettingsFlow](variables/mockSettingsFlow.md)                         | Mutable settings flow for MSW.                                                              |
| [mockVerificationFlow](variables/mockVerificationFlow.md)                 | Mutable verification flow for MSW.                                                          |

## Functions

| Function                                                                    | Description |
| --------------------------------------------------------------------------- | ----------- |
| [getMockRegistrationPostResult](functions/getMockRegistrationPostResult.md) | -           |
| [resetKratosFlowMocks](functions/resetKratosFlowMocks.md)                   | -           |
| [setMockRegistrationPostResult](functions/setMockRegistrationPostResult.md) | -           |
