[**@saflib/email-service**](../index.md)

---

# Class: MockEmailService

In-memory [EmailService](../interfaces/EmailService.md) that records sends to [sentEmails](../variables/sentEmails.md).
Used by Express mock routes and unit tests without a vendor adapter.

## Implements

- [`EmailService`](../interfaces/EmailService.md)

## Constructors

### Constructor

> **new MockEmailService**(): `MockEmailService`

#### Returns

`MockEmailService`

## Properties

### isMocked

> `readonly` **isMocked**: `true` = `true`

#### Implementation of

[`EmailService`](../interfaces/EmailService.md).[`isMocked`](../interfaces/EmailService.md#ismocked)

## Methods

### sendEmail()

> **sendEmail**(`options`): `Promise`\<[`EmailResult`](../interfaces/EmailResult.md)\>

#### Parameters

| Parameter | Type                                              |
| --------- | ------------------------------------------------- |
| `options` | [`EmailOptions`](../type-aliases/EmailOptions.md) |

#### Returns

`Promise`\<[`EmailResult`](../interfaces/EmailResult.md)\>

#### Implementation of

[`EmailService`](../interfaces/EmailService.md).[`sendEmail`](../interfaces/EmailService.md#sendemail)
