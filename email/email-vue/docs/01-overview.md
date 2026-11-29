# @saflib/email-vue

Admin pages for checking a product's emails without a real inbox, while the
server mocks email sends:

- `SentEmailsAsync`: every captured email, filterable by recipient.
- `LastMockEmailPageAsync`: the most recent one to an address, in full. Most
  useful in Playwright tests.

```ts
import SentEmailsAsync from "@saflib/email-vue/pages/SentEmailsAsync.vue";
import LastMockEmailPageAsync from "@saflib/email-vue/pages/LastMockEmailPageAsync.vue";
```

They read the sent-email route that `createEmailsRouter` (from `@saflib/email-service`)
serves on the product API (it answers only while email sends are mocked).
Spread `email_vue_strings` (from `@saflib/email-vue/strings`) into the SPA's
strings.

## Testing a flow that sends email

When a flow sends an email, open the last-email page for that recipient
(`?user_email=`; it defaults to the signed-in user's email) and interact with
the email as a person would:

```typescript
await page.goto(`${adminOrigin}/mock-emails/last?user_email=${encodeURIComponent(email)}`);
await expect(page.getByRole("heading", { name: "Email Verification" })).toBeVisible();
await page.getByRole("link", { name: "Click Here to Verify Your Email" }).click();
```

The path is whatever the admin SPA routes the page to.

See the [reference](./ref/index.md) for props.
