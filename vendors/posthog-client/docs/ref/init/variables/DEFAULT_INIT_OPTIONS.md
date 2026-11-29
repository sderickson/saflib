[**@saflib/vendors-posthog-client**](../../index.md)

---

# Variable: DEFAULT\_INIT\_OPTIONS

> `const` **DEFAULT\_INIT\_OPTIONS**: `object`

Conservative defaults: cookieless (no cookie banner) and no session replay.

Requires "Cookieless server hash mode" enabled in PostHog project settings,
otherwise cookieless events are dropped at ingest.

## Type Declaration

### cookieless\_mode

> `readonly` **cookieless\_mode**: `"always"` = `"always"`

### disable\_session\_recording

> `readonly` **disable\_session\_recording**: `true` = `true`

### person\_profiles

> `readonly` **person\_profiles**: `"never"` = `"never"`
