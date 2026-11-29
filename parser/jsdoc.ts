import ts from "typescript";

const DOCSTRING_MAX_LEN = 200;

/**
 * First prose line of a leading JSDoc block on `node`, or `null`.
 * Skips `@tags`; prefers `/**` over `//` / plain block comments.
 */
export function leadingDocstring(
  sf: ts.SourceFile,
  node: ts.Node,
): string | null {
  const jsdoc = leadingJsdocComment(sf, node);
  if (!jsdoc) return null;

  const body = jsdoc.replace(/^\/\*\*?/, "").replace(/\*\/$/, "");
  for (const rawLine of body.split("\n")) {
    let line = rawLine.replace(/^\s*\*\s?/, "").trim();
    if (!line || line.startsWith("@")) continue;
    line = line.replace(/\s+/g, " ").trim();
    if (!line) continue;
    return line.length > DOCSTRING_MAX_LEN
      ? line.slice(0, DOCSTRING_MAX_LEN)
      : line;
  }
  return null;
}

/** The last `/** … *\/` block directly before `node`, raw. */
function leadingJsdocComment(sf: ts.SourceFile, node: ts.Node): string | undefined {
  const text = sf.getFullText();
  const ranges = ts.getLeadingCommentRanges(text, node.getFullStart());
  if (!ranges?.length) return undefined;
  // Prefer the last /** ... */ closest to the declaration.
  let jsdoc: string | undefined;
  for (const range of ranges) {
    const comment = text.slice(range.pos, range.end);
    if (comment.startsWith("/**")) jsdoc = comment;
  }
  return jsdoc;
}

/**
 * The whole leading JSDoc block on `node` as prose: comment markers removed,
 * paragraphs and `@tags` kept, trailing blank lines dropped. `null` when absent.
 */
export function leadingDoc(sf: ts.SourceFile, node: ts.Node): string | null {
  const jsdoc = leadingJsdocComment(sf, node);
  if (!jsdoc) return null;
  const body = jsdoc.replace(/^\/\*\*?/, "").replace(/\*\/$/, "");
  const lines = body.split("\n").map((l) => l.replace(/^\s*\*\s?/, "").trimEnd());
  while (lines.length && !lines[0]!.trim()) lines.shift();
  while (lines.length && !lines[lines.length - 1]!.trim()) lines.pop();
  const out = lines.join("\n").trim();
  return out || null;
}
