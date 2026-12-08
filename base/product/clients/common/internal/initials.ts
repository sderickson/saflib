/**
 * Up to two initials for the account avatar, from the Kratos identity's
 * traits: the name (a string, or `{ first, last }` as the identity schema
 * defines it), else the email, else "?".
 */
export function initialsFromTraits(traits: unknown): string {
  const t = (traits ?? {}) as { name?: unknown; email?: unknown };
  let source = "";
  if (typeof t.name === "string") source = t.name;
  else if (t.name && typeof t.name === "object") {
    const { first, last } = t.name as { first?: unknown; last?: unknown };
    source = [first, last].filter((v): v is string => typeof v === "string").join(" ");
  }
  if (!source.trim() && typeof t.email === "string") source = t.email;
  const parts = source.split(/[\s@.]+/).filter(Boolean);
  return parts.slice(0, 2).map((p) => p[0]!.toUpperCase()).join("") || "?";
}
