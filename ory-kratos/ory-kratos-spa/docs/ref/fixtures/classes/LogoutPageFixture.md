[**@saflib/ory-kratos-spa**](../../index.md)

---

# Class: LogoutPageFixture

Navigation helpers for ./LogoutAsync.vue (browser logout flow; redirects via Kratos).

## Constructors

### Constructor

> **new LogoutPageFixture**(`page`): `LogoutPageFixture`

#### Parameters

| Parameter | Type   |
| --------- | ------ |
| `page`    | `Page` |

#### Returns

`LogoutPageFixture`

## Properties

### page

> `readonly` **page**: `Page`

## Methods

### gotoLogout()

> **gotoLogout**(`options?`): `Promise`\<`void`\>

Runs browser logout on the auth host and waits until the browser has reached returnTo
(defaults to site root: process.env.PROTOCOL://process.env.DOMAIN/).

#### Parameters

| Parameter           | Type                         |
| ------------------- | ---------------------------- |
| `options?`          | \{ `returnTo?`: `string`; \} |
| `options.returnTo?` | `string`                     |

#### Returns

`Promise`\<`void`\>
