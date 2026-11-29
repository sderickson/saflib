[**@saflib/email-service**](../index.md)

---

# Interface: EmailsRouterOptions

## Properties

### apiSpec?

> `optional` **apiSpec?**: `OpenApiDocument`

Defaults to jsonSpec from `@saflib/email-spec`.

---

### emailService

> **emailService**: [`EmailService`](EmailService.md)

Service used to decide whether listing sent emails is allowed (mock only).
