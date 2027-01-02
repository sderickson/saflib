const MOST = 5;

/** Says what `git status --porcelain` lists, as something a job has: by name, and whether it's all new. Null when it lists nothing. */
export function describeUncommitted(status: string): string | null {
  const lines = status.split("\n").map((line) => line.trim()).filter(Boolean);
  if (!lines.length) return null;
  const files = lines.map((line) => line.replace(/^\S{1,2}\s+/, ""));
  const what = lines.every((line) => line.startsWith("??")) ? "new files" : "changes";
  const more = files.length > MOST ? ` and ${files.length - MOST} more` : "";
  return `${what} the agent hasn't committed (${files.slice(0, MOST).join(", ")}${more})`;
}
