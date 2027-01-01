/** Runs git in a repository: what it printed, or null when it failed. */
export type Git = (args: string[]) => Promise<string | null>;

/**
 * The first commit on the remote's main branch, as last fetched, that is a
 * branch's, or has exactly its files; null when none does. Landing squashes,
 * so the branch's own commits never get there, but this holds however it was
 * merged, by hand on GitHub too.
 */
export async function landedAs(git: Git, head: string): Promise<string | null> {
  const tree = await git(["rev-parse", `${head}^{tree}`]);
  for (const main of ["refs/remotes/origin/main", "refs/remotes/origin/master"]) {
    const base = await git(["merge-base", head, main]);
    if (!base) continue;
    if (base === head) return head; // Merged as it is.
    const commits = await git(["log", "--reverse", "--format=%T %H", `${base}..${main}`]);
    const match = commits?.split("\n").find((line) => line.startsWith(`${tree} `));
    if (match) return match.split(" ")[1]!;
  }
  return null;
}

/** Whether one commit has all that another does, by its history or, where that one was squashed, by its files. */
export async function hasWork(git: Git, commit: string, of: string): Promise<boolean> {
  const includes = async (a: string, b: string) => (await git(["merge-base", "--is-ancestor", b, a])) !== null;
  if (await includes(commit, of)) return true;
  const [landed, on] = await Promise.all([landedAs(git, of), landedAs(git, commit)]);
  return (landed !== null && (await includes(commit, landed))) || (on !== null && (await includes(on, landed ?? of)));
}
