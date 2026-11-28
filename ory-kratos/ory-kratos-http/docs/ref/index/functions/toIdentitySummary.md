[**@saflib/ory-kratos-http**](../../index.md)

---

# Function: toIdentitySummary()

> **toIdentitySummary**(`raw`, `profile?`): \{ `admin?`: `boolean`; `created_at`: `string`; `email`: `string` \| `null`; `id`: `string`; `name`: `string` \| `null`; `org`: `string` \| `null`; `role`: `string` \| `null`; `state`: `string`; `verified`: `boolean`; \} \| `null`

Maps a Kratos admin identity to what admin pages show.

## Parameters

| Parameter  | Type                                                  |
| ---------- | ----------------------------------------------------- |
| `raw`      | `unknown`                                             |
| `profile?` | [`IdentityProfile`](../interfaces/IdentityProfile.md) |

## Returns

### Type Literal

\{ `admin?`: `boolean`; `created_at`: `string`; `email`: `string` \| `null`; `id`: `string`; `name`: `string` \| `null`; `org`: `string` \| `null`; `role`: `string` \| `null`; `state`: `string`; `verified`: `boolean`; \}

#### admin?

> `optional` **admin?**: `boolean`

##### Description

A site admin: the email is in ADMIN_EMAILS and verified (the same rule the server's auth uses). Admin lists put admins first.

#### created\_at

> **created\_at**: `string`

Format: date-time

#### email

> **email**: `string` \| `null`

##### Description

The identity's email trait.

#### id

> **id**: `string`

##### Description

Kratos identity id.

#### name

> **name**: `string` \| `null`

##### Description

Display name, when the product supplies one.

#### org

> **org**: `string` \| `null`

##### Description

The org(s) the person belongs to, when the product has orgs.

#### role

> **role**: `string` \| `null`

##### Description

Their role in that org, when the product has roles.

#### state

> **state**: `string`

##### Description

Kratos identity state (`active` or `inactive`).

#### verified

> **verified**: `boolean`

##### Description

Whether any verifiable address is verified.

---

`null`
