**@saflib/email-service**

---

# @saflib/email-service

## Classes

| Class                                           | Description                                                                                                                                                                            |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [MockEmailService](classes/MockEmailService.md) | In-memory [EmailService](interfaces/EmailService.md) that records sends to [sentEmails](variables/sentEmails.md). Used by Express mock routes and unit tests without a vendor adapter. |

## Interfaces

| Interface                                                | Description                                                |
| -------------------------------------------------------- | ---------------------------------------------------------- |
| [EmailResult](interfaces/EmailResult.md)                 | Result of sending an email.                                |
| [EmailService](interfaces/EmailService.md)               | -                                                          |
| [EmailsRouterOptions](interfaces/EmailsRouterOptions.md) | -                                                          |
| [SentEmail](interfaces/SentEmail.md)                     | A record of an email that was sent. Only used for mocking. |

## Type Aliases

| Type Alias                                   | Description                                |
| -------------------------------------------- | ------------------------------------------ |
| [EmailAddress](type-aliases/EmailAddress.md) | -                                          |
| [EmailOptions](type-aliases/EmailOptions.md) | Options for sending a transactional email. |

## Variables

| Variable                              | Description                                                                                                                                                            |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [sentEmails](variables/sentEmails.md) | In-memory log of sent emails when using mock mode. Shared by [MockEmailService](classes/MockEmailService.md) / vendor mock adapters and Express routes that expose it. |

## Functions

| Function                                                      | Description                                                     |
| ------------------------------------------------------------- | --------------------------------------------------------------- |
| [createEmailsRouter](functions/createEmailsRouter.md)         | Express routes to inspect mock-sent emails (E2E / dev tooling). |
| [createMockEmailService](functions/createMockEmailService.md) | Factory for [MockEmailService](classes/MockEmailService.md).    |
