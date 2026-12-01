// BEGIN WORKFLOW AREA string-imports FOR vue/add-library-page
import { last_mock_email_page } from "#internal/pages/last-mock-email-page/LastMockEmailPage.strings.ts";
import { sent_emails } from "#internal/pages/sent-emails/SentEmails.strings.ts";
// END WORKFLOW AREA

/**
 * All of email-vue's copy, for translation: SPAs that use these pages spread
 * `email_vue_strings` into their own strings (so the keys match), and the
 * pages look strings up through `useReverseT` from `#i18n.ts`.
 */
export const email_vue_strings = {
  // BEGIN WORKFLOW AREA string-object FOR vue/add-library-page
  sent_emails,
  last_mock_email_page,
  // END WORKFLOW AREA
};
