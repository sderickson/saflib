[**@saflib/ory-kratos-http**](../../index.md)

---

# Function: matchesIdentitySearch()

> **matchesIdentitySearch**(`record`, `q`): `boolean`

Case-insensitive match on name or email (substring) or id (prefix).

## Parameters

| Parameter           | Type                                                                                                                                                                                                                         | Description                                                                                                                                   |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `record`            | \{ `admin?`: `boolean`; `created_at`: `string`; `email`: `string` \| `null`; `id`: `string`; `name`: `string` \| `null`; `org`: `string` \| `null`; `role`: `string` \| `null`; `state`: `string`; `verified`: `boolean`; \} | -                                                                                                                                             |
| `record.admin?`     | `boolean`                                                                                                                                                                                                                    | **Description** A site admin: the email is in ADMIN_EMAILS and verified (the same rule the server's auth uses). Admin lists put admins first. |
| `record.created_at` | `string`                                                                                                                                                                                                                     | Format: date-time                                                                                                                             |
| `record.email`      | `string` \| `null`                                                                                                                                                                                                           | **Description** The identity's email trait.                                                                                                   |
| `record.id`         | `string`                                                                                                                                                                                                                     | **Description** Kratos identity id.                                                                                                           |
| `record.name`       | `string` \| `null`                                                                                                                                                                                                           | **Description** Display name, when the product supplies one.                                                                                  |
| `record.org`        | `string` \| `null`                                                                                                                                                                                                           | **Description** The org(s) the person belongs to, when the product has orgs.                                                                  |
| `record.role`       | `string` \| `null`                                                                                                                                                                                                           | **Description** Their role in that org, when the product has roles.                                                                           |
| `record.state`      | `string`                                                                                                                                                                                                                     | **Description** Kratos identity state (`active` or `inactive`).                                                                               |
| `record.verified`   | `boolean`                                                                                                                                                                                                                    | **Description** Whether any verifiable address is verified.                                                                                   |
| `q`                 | `string`                                                                                                                                                                                                                     | -                                                                                                                                             |

## Returns

`boolean`
