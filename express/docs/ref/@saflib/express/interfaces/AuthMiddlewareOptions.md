[**@saflib/express**](../../../index.md)

---

# Interface: AuthMiddlewareOptions

Session requirements. Routes get these from OpenAPI `security` via the
built-in `session` resolver (`site-admin`, `email-verified`, `mfa` scopes).

## Properties

### adminRequired?

> `optional` **adminRequired?**: `boolean`

Require a site admin; implies verified email + MFA.

---

### emailVerificationRequired?

> `optional` **emailVerificationRequired?**: `boolean`

When true, respond with 403 unless `auth.emailVerified` is true.

---

### mfaRequired?

> `optional` **mfaRequired?**: `boolean`

When true, respond with 403 unless the session meets MFA (AAL2+).
