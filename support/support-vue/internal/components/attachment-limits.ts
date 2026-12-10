import { support_attachments as strings } from "./SupportAttachments.strings.ts";

/** Types the server accepts (it checks the bytes; this is for the picker). */
export const ATTACHMENT_TYPES = ["image/png", "image/jpeg", "image/gif", "image/webp", "application/pdf"];
const MAX_FILES = 5;
const MAX_BYTES = 10 * 1024 * 1024;
const MAX_TOTAL_BYTES = 15 * 1024 * 1024;

/** The first limit the files break, as a string to show, or null if they're fine. */
export function attachmentProblem(files: File[]): string | null {
  if (files.length > MAX_FILES) return strings.too_many;
  if (files.some((f) => !ATTACHMENT_TYPES.includes(f.type))) return strings.wrong_type;
  if (files.some((f) => f.size > MAX_BYTES)) return strings.too_big;
  if (files.reduce((sum, f) => sum + f.size, 0) > MAX_TOTAL_BYTES) return strings.too_big_total;
  return null;
}

/** "48 KB", "2.1 MB". */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
