const DEFAULT_MAX_DIFF_BYTES = 512_000;

/** Cut a diff that's too big to show, saying so at the end. */
export function limitDiff(text: string, maxBytes = DEFAULT_MAX_DIFF_BYTES): { text: string; truncated: boolean } {
  const bytes = Buffer.byteLength(text, "utf8");
  if (bytes <= maxBytes) return { text, truncated: false };
  return {
    text: `${text.slice(0, maxBytes)}\n\n… diff output truncated (${bytes} bytes) …\n`,
    truncated: true,
  };
}
