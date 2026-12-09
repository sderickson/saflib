import { support_dialog } from "./components/SupportDialog.strings.ts";
import { support_context_view } from "#internal/components/SupportContextView.strings.ts";
import { support_attachments } from "#internal/components/SupportAttachments.strings.ts";
// BEGIN WORKFLOW AREA string-imports FOR vue/add-library-page
import { support_tickets } from "#internal/pages/SupportTickets.strings.ts";
import { support_ticket } from "#internal/pages/SupportTicket.strings.ts";
import { admin_support_tickets } from "#internal/pages/AdminSupportTickets.strings.ts";
import { admin_support_ticket } from "#internal/pages/AdminSupportTicket.strings.ts";
// END WORKFLOW AREA

/**
 * All of this library's copy, for translation. Each page or component keeps
 * its strings in a `*.strings.ts` file beside it and adds them here; SPAs that
 * use the library spread this into their own strings (so the keys match), and
 * the library looks strings up through `useReverseT` from `#i18n.ts`.
 */
export const support_vue_strings = {
  support_dialog,
  support_context_view,
  support_attachments,
  // BEGIN WORKFLOW AREA string-object FOR vue/add-library-page

  support_tickets,
  support_ticket,
  admin_support_tickets,
  admin_support_ticket,
  // END WORKFLOW AREA
};
