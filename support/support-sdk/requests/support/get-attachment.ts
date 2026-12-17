import { getApiSubdomain, getBaseUrl } from "@saflib/sdk";

/**
 * Where the ticket's owner downloads an attachment: a plain URL for an
 * `<img src>` or link (the session cookie goes with it; a GET needs no CSRF
 * token).
 */
export function supportAttachmentUrl(ticketId: string, attachmentId: string): string {
  return `${getBaseUrl(getApiSubdomain())}/support/tickets/${encodeURIComponent(ticketId)}/attachments/${encodeURIComponent(attachmentId)}`;
}
