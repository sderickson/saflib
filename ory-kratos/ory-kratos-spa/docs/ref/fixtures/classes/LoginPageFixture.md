[**@saflib/ory-kratos-spa**](../../index.md)

---

# Class: LoginPageFixture

Page helpers for ./Login.vue (Kratos login flow UI).

## Constructors

### Constructor

> **new LoginPageFixture**(`page`): `LoginPageFixture`

#### Parameters

| Parameter | Type   |
| --------- | ------ |
| `page`    | `Page` |

#### Returns

`LoginPageFixture`

## Properties

### page

> `readonly` **page**: `Page`

## Methods

### fillIdentifier()

> **fillIdentifier**(`email`): `Promise`\<`void`\>

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `email`   | `string` |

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

### gotoLogin()

> **gotoLogin**(`options?`): `Promise`\<`void`\>

Opens the auth host login flow (browser flow creation). Optional returnTo sets `?return_to=`.

Tolerates an in-flight redirect to the same login URL (e.g. app auth gate
bouncing after logout), which otherwise aborts `page.goto`.

#### Parameters

| Parameter           | Type                         |
| ------------------- | ---------------------------- |
| `options?`          | \{ `returnTo?`: `string`; \} |
| `options.returnTo?` | `string`                     |

#### Returns

`Promise`\<`void`\>

---

### signInWithPassword()

> **signInWithPassword**(`email`, `password`): `Promise`\<`void`\>

Identifier + password + submit (default Ory login flow).

#### Parameters

| Parameter  | Type     |
| ---------- | -------- |
| `email`    | `string` |
| `password` | `string` |

#### Returns

`Promise`\<`void`\>

---

### submitPasswordSignIn()

> **submitPasswordSignIn**(): `Promise`\<`void`\>

#### Returns

`Promise`\<`void`\>

---

### toBeVisible()

> **toBeVisible**(): `Promise`\<`void`\>

Asserts the first-step login view is visible, like `expect(locator).toBeVisible()`.

#### Returns

`Promise`\<`void`\>
