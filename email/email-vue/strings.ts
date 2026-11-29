import { last_mock_email_page } from "#internal/pages/last-mock-email-page/LastMockEmailPage.strings.ts";
import { sent_emails } from "#internal/pages/sent-emails/SentEmails.strings.ts";

/**
 * All of email-vue's copy, for translation: SPAs that use these pages spread
 * `email_vue_strings` into their own strings (so the keys match), and the
 * pages look strings up through `useReverseT` from `#i18n.ts`.
 */
export const email_vue_strings = { sent_emails, last_mock_email_page };
