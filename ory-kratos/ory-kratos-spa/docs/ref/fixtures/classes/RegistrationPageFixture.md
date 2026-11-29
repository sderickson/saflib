[**@saflib/ory-kratos-spa**](../../index.md)

---

# Class: RegistrationPageFixture

Page helpers for ./Registration.vue (Kratos registration flow UI).

## Constructors

### Constructor

> **new RegistrationPageFixture**(`page`): `RegistrationPageFixture`

#### Parameters

| Parameter | Type   |
| --------- | ------ |
| `page`    | `Page` |

#### Returns

`RegistrationPageFixture`

## Properties

### page

> `readonly` **page**: `Page`

## Methods

### completeEmailVerification()

> **completeEmailVerification**(`adminLastEmailLink`, `params`): `Promise`\<`void`\>

Opens the admin last-mock-email page (`adminLinks.lastMockEmail` from the product links package),
then follows the Kratos verification link from the newest matching mock-sent email.

#### Parameters

| Parameter            | Type                                                 | Description                                                          |
| -------------------- | ---------------------------------------------------- | -------------------------------------------------------------------- |
| `adminLastEmailLink` | `Link`                                               | -                                                                    |
| `params`             | \{ `subdomain?`: `string`; `userEmail`: `string`; \} | -                                                                    |
| `params.subdomain?`  | `string`                                             | — SDK service subdomain for `GET /email/sent` (defaults to `"api"`). |
| `params.userEmail`   | `string`                                             | -                                                                    |

#### Returns

`Promise`\<`void`\>

---

### completeRegistration()

> **completeRegistration**(`email`, `password`): `Promise`\<`void`\>

Full registration: email step, then password step (two-step Kratos flow).
Fills first/last name only when those traits exist in the flow (schema-dependent).

#### Parameters

| Parameter  | Type     |
| ---------- | -------- |
| `email`    | `string` |
| `password` | `string` |

#### Returns

`Promise`\<`void`\>

---

### fillEmail()

> **fillEmail**(`email`): `Promise`\<`void`\>

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `email`   | `string` |

#### Returns

`Promise`\<`void`\>

---

### fillFirstName()

> **fillFirstName**(`firstName`): `Promise`\<`void`\>

#### Parameters

| Parameter   | Type     |
| ----------- | -------- |
| `firstName` | `string` |

#### Returns

`Promise`\<`void`\>

---

### fillLastName()

> **fillLastName**(`lastName`): `Promise`\<`void`\>

#### Parameters

| Parameter  | Type     |
| ---------- | -------- |
| `lastName` | `string` |

#### Returns

`Promise`\<`void`\>

---

### fillPassword()

> **fillPassword**(`password`): `Promise`\<`void`\>

#### Parameters

| Parameter  | Type     |
| ---------- | -------- |
| `password` | `string` |

#### Returns

`Promise`\<`void`\>

---

### gotoRegistration()

> **gotoRegistration**(): `Promise`\<`void`\>

Opens the auth host registration entry route (two-step Kratos flow).
Uses process.env.PROTOCOL and process.env.DOMAIN (e.g. Playwright client config).

#### Returns

`Promise`\<`void`\>

---

### submitEmailStep()

> **submitEmailStep**(): `Promise`\<`void`\>

#### Returns

`Promise`\<`void`\>

---

### submitPasswordStep()

> **submitPasswordStep**(): `Promise`\<`void`\>

#### Returns

`Promise`\<`void`\>

---

### toBeVisible()

> **toBeVisible**(): `Promise`\<`void`\>

Asserts the registration view is visible (intro + flow shell), like `expect(locator).toBeVisible()`.

#### Returns

`Promise`\<`void`\>
