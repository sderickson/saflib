/** The most context, as JSON, a ticket may carry (defaults and product together). */
export const MAX_CONTEXT_BYTES = 16 * 1024;

/** Whether a ticket's context fits in {@link MAX_CONTEXT_BYTES}. */
export function contextFits(context: { defaults: unknown; product: unknown }): boolean {
  return Buffer.byteLength(JSON.stringify(context), "utf8") <= MAX_CONTEXT_BYTES;
}
