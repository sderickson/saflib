import { getApiSubdomain, getBaseUrl } from "@saflib/sdk";

/** Where a site admin downloads an attachment on any ticket (see `supportAttachmentUrl`). */
export function adminSupportAttachmentUrl(ticketId: string, attachmentId: string): string {
  return `${getBaseUrl(getApiSubdomain())}/admin/support/tickets/${encodeURIComponent(ticketId)}/attachments/${encodeURIComponent(attachmentId)}`;
}
