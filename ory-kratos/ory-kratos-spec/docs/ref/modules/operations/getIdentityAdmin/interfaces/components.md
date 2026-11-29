[**@saflib/ory-kratos-spec**](../../../../index.md)

---

# Interface: components

## Properties

### headers

> **headers**: `never`

---

### parameters

> **parameters**: `never`

---

### pathItems

> **pathItems**: `never`

---

### requestBodies

> **requestBodies**: `never`

---

### responses

> **responses**: `never`

---

### schemas

> **schemas**: `object`

#### error

> **error**: `object`

##### error.code?

> `optional` **code?**: `string`

###### Description

A short, machine-readable error code, for when HTTP status codes are not sufficient.

##### error.message?

> `optional` **message?**: `string`

###### Description

A human-readable description of the error.

###### Example

```ts
The requested resource could not be found.
```

#### Error

> **Error**: `object`

##### Error.code?

> `optional` **code?**: `string`

###### Description

A short, machine-readable error code, for when HTTP status codes are not sufficient.

##### Error.message?

> `optional` **message?**: `string`

###### Description

A human-readable description of the error.

###### Example

```ts
The requested resource could not be found.
```

#### identity-record

> **identity-record**: `object` & `object`

##### Type Declaration

###### admin?

> `optional` **admin?**: `boolean`

###### Description

A site admin: the email is in ADMIN_EMAILS and verified (the same rule the server's auth uses). Admin lists put admins first.

###### created\_at

> **created\_at**: `string`

Format: date-time

###### email

> **email**: `string` \| `null`

###### Description

The identity's email trait.

###### id

> **id**: `string`

###### Description

Kratos identity id.

###### name

> **name**: `string` \| `null`

###### Description

Display name, when the product supplies one.

###### org

> **org**: `string` \| `null`

###### Description

The org(s) the person belongs to, when the product has orgs.

###### role

> **role**: `string` \| `null`

###### Description

Their role in that org, when the product has roles.

###### state

> **state**: `string`

###### Description

Kratos identity state (`active` or `inactive`).

###### verified

> **verified**: `boolean`

###### Description

Whether any verifiable address is verified.

###### last\_sign\_in\_at

> **last\_sign\_in\_at**: `string` \| `null`

Format: date-time

###### Description

When they last signed in, from their Kratos sessions.

###### mfa

> **mfa**: `boolean`

###### Description

Whether a second factor (TOTP, security key or passkey) is set up.

##### Description

An identity as the Users page lists it.

#### identity-summary

> **identity-summary**: `object`

##### Description

What admin pages need to show a person. Resolved at read time; never stored.

##### identity-summary.admin?

> `optional` **admin?**: `boolean`

###### Description

A site admin: the email is in ADMIN_EMAILS and verified (the same rule the server's auth uses). Admin lists put admins first.

##### identity-summary.created\_at

> **created\_at**: `string`

Format: date-time

##### identity-summary.email

> **email**: `string` \| `null`

###### Description

The identity's email trait.

##### identity-summary.id

> **id**: `string`

###### Description

Kratos identity id.

##### identity-summary.name

> **name**: `string` \| `null`

###### Description

Display name, when the product supplies one.

##### identity-summary.org

> **org**: `string` \| `null`

###### Description

The org(s) the person belongs to, when the product has orgs.

##### identity-summary.role

> **role**: `string` \| `null`

###### Description

Their role in that org, when the product has roles.

##### identity-summary.state

> **state**: `string`

###### Description

Kratos identity state (`active` or `inactive`).

##### identity-summary.verified

> **verified**: `boolean`

###### Description

Whether any verifiable address is verified.

#### IdentityRecord

> **IdentityRecord**: `object` & `object`

##### Type Declaration

###### admin?

> `optional` **admin?**: `boolean`

###### Description

A site admin: the email is in ADMIN_EMAILS and verified (the same rule the server's auth uses). Admin lists put admins first.

###### created\_at

> **created\_at**: `string`

Format: date-time

###### email

> **email**: `string` \| `null`

###### Description

The identity's email trait.

###### id

> **id**: `string`

###### Description

Kratos identity id.

###### name

> **name**: `string` \| `null`

###### Description

Display name, when the product supplies one.

###### org

> **org**: `string` \| `null`

###### Description

The org(s) the person belongs to, when the product has orgs.

###### role

> **role**: `string` \| `null`

###### Description

Their role in that org, when the product has roles.

###### state

> **state**: `string`

###### Description

Kratos identity state (`active` or `inactive`).

###### verified

> **verified**: `boolean`

###### Description

Whether any verifiable address is verified.

###### last\_sign\_in\_at

> **last\_sign\_in\_at**: `string` \| `null`

Format: date-time

###### Description

When they last signed in, from their Kratos sessions.

###### mfa

> **mfa**: `boolean`

###### Description

Whether a second factor (TOTP, security key or passkey) is set up.

#### IdentitySummary

> **IdentitySummary**: `object`

##### IdentitySummary.admin?

> `optional` **admin?**: `boolean`

###### Description

A site admin: the email is in ADMIN_EMAILS and verified (the same rule the server's auth uses). Admin lists put admins first.

##### IdentitySummary.created\_at

> **created\_at**: `string`

Format: date-time

##### IdentitySummary.email

> **email**: `string` \| `null`

###### Description

The identity's email trait.

##### IdentitySummary.id

> **id**: `string`

###### Description

Kratos identity id.

##### IdentitySummary.name

> **name**: `string` \| `null`

###### Description

Display name, when the product supplies one.

##### IdentitySummary.org

> **org**: `string` \| `null`

###### Description

The org(s) the person belongs to, when the product has orgs.

##### IdentitySummary.role

> **role**: `string` \| `null`

###### Description

Their role in that org, when the product has roles.

##### IdentitySummary.state

> **state**: `string`

###### Description

Kratos identity state (`active` or `inactive`).

##### IdentitySummary.verified

> **verified**: `boolean`

###### Description

Whether any verifiable address is verified.
