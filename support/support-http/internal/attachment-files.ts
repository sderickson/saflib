import { readFile } from "node:fs/promises";
import createError from "http-errors";
import { uploadToDiskOptions } from "@saflib/express";
import type multer from "multer";

/** Each file at most 10 MB. */
export const ATTACHMENT_MAX_BYTES = 10 * 1024 * 1024;
/** All of one upload's files together at most 15 MB. */
export const ATTACHMENTS_TOTAL_MAX_BYTES = 15 * 1024 * 1024;

/** Multer limits for the upload route: written to temp files, cleaned up after the response. */
export const attachmentUploadOptions: multer.Options = {
  ...uploadToDiskOptions,
  limits: { ...uploadToDiskOptions.limits, fileSize: ATTACHMENT_MAX_BYTES, files: 5 },
};

const startsWith = (data: Buffer, bytes: number[], offset = 0) => bytes.every((b, i) => data[offset + i] === b);
const ascii = (s: string) => [...s].map((c) => c.charCodeAt(0));

/**
 * The type the bytes are, if they're one we accept; null otherwise. Decided
 * by the file's first bytes, never by its name or the browser's claim, so
 * a renamed HTML file can't be served back as an image.
 */
export function sniffAttachmentType(data: Buffer): string | null {
  if (startsWith(data, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  if (startsWith(data, [0xff, 0xd8, 0xff])) return "image/jpeg";
  if (startsWith(data, ascii("GIF87a")) || startsWith(data, ascii("GIF89a"))) return "image/gif";
  if (startsWith(data, ascii("RIFF")) && startsWith(data, ascii("WEBP"), 8)) return "image/webp";
  if (startsWith(data, ascii("%PDF-"))) return "application/pdf";
  return null;
}

/** An uploaded file, read and checked: its bytes and the type they really are. */
export interface CheckedAttachment {
  filename: string;
  contentType: string;
  data: Buffer;
}

/**
 * Read multer's temp files and check them: 422 if one isn't an accepted
 * type or they total over the limit. Names are trimmed to 200 characters
 * and stripped of path separators; they're only ever shown.
 */
export async function readCheckedAttachments(files: Express.Multer.File[]): Promise<CheckedAttachment[]> {
  const total = files.reduce((sum, f) => sum + f.size, 0);
  if (total > ATTACHMENTS_TOTAL_MAX_BYTES) {
    throw createError(422, "Attachments must total 15 MB or less.", { code: "FILES_TOO_LARGE" });
  }
  const checked: CheckedAttachment[] = [];
  for (const file of files) {
    const data = await readFile(file.path);
    const contentType = sniffAttachmentType(data);
    if (!contentType) {
      throw createError(422, "Attachments must be PNG, JPEG, GIF, WebP or PDF files.", { code: "INVALID_FILE_TYPE" });
    }
    const filename = (file.originalname.split(/[\\/]/).pop() || "attachment").slice(0, 200);
    checked.push({ filename, contentType, data });
  }
  return checked;
}

/**
 * Headers for sending an attachment back. Images show inline; PDFs
 * download. `nosniff` and a locked-down CSP keep a file from ever running
 * as a page on this origin; the site's own apps may embed it.
 */
export function attachmentResponseHeaders(filename: string, contentType: string): Record<string, string> {
  const disposition = contentType.startsWith("image/") ? "inline" : "attachment";
  const fallback = filename.replace(/[^\x20-\x7e]|["\\]/g, "_");
  return {
    "Content-Type": contentType,
    "Content-Disposition": `${disposition}; filename="${fallback}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "default-src 'none'; sandbox",
    "Cache-Control": "private, max-age=3600",
    // Helmet's default is same-origin, which stops the app (another
    // subdomain) showing a screenshot in an <img>; same-site still keeps
    // other sites from embedding it.
    "Cross-Origin-Resource-Policy": "same-site",
  };
}
