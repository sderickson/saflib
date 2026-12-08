/**
 * The branch's commits and which review items each touched: one
 * `git log -p -U0` over fork..head, matched to items by file (following
 * renames) and by the item's name appearing in the commit's changed lines
 * or in a hunk header's enclosing-declaration context.
 */
import { logPatch } from "@saflib/git/commits/log-patch";
import { type GitCommandError } from "@saflib/git/errors/git-command-error";
import type { ReturnsError } from "@saflib/utils";
import type { ReviewItem } from "#branch/types.ts";

export interface CommitFileChange {
  path: string;
  old_path?: string;
  added: boolean;
  deleted: boolean;
  /** Changed lines (added and removed), joined. */
  text: string;
}

export interface BranchCommit {
  hash: string;
  subject: string;
  authored_at: string;
  files: CommitFileChange[];
}

const RS = "\x1e";
const US = "\x1f";

/**
 * Commits from `base` (exclusive) to `head`, oldest first, with their changed
 * lines. Merges (e.g. main merged in to update the branch) aren't listed.
 */
export function listBranchCommits(repoRoot: string, base: string, head: string): ReturnsError<BranchCommit[], GitCommandError> {
  const { result, error } = logPatch(repoRoot, `${base}..${head}`, `${RS}%H${US}%aI${US}%s`);
  if (error) return { error };
  return { result: parseLogPatch(result) };
}

export function parseLogPatch(stdout: string): BranchCommit[] {
  const commits: BranchCommit[] = [];
  for (const record of stdout.split(RS)) {
    if (!record.trim()) continue;
    const nl = record.indexOf("\n");
    const header = nl < 0 ? record : record.slice(0, nl);
    const [hash, authored_at, subject] = header.split(US) as [string, string, string];
    const files: CommitFileChange[] = [];
    let current: (CommitFileChange & { lines: string[] }) | null = null;
    const flush = () => {
      if (current) files.push({ path: current.path, ...(current.old_path ? { old_path: current.old_path } : {}), added: current.added, deleted: current.deleted, text: current.lines.join("\n") });
    };
    for (const line of (nl < 0 ? "" : record.slice(nl + 1)).split("\n")) {
      if (line.startsWith("diff --git ")) {
        flush();
        const m = /^diff --git a\/(.*) b\/(.*)$/.exec(line);
        current = { path: m?.[2] ?? "", added: false, deleted: false, text: "", lines: [] };
        if (m && m[1] !== m[2]) current.old_path = m[1];
      } else if (!current) {
        continue;
      } else if (line.startsWith("new file mode")) {
        current.added = true;
      } else if (line.startsWith("deleted file mode")) {
        current.deleted = true;
      } else if (line.startsWith("rename from ")) {
        current.old_path = line.slice("rename from ".length);
      } else if (line.startsWith("rename to ")) {
        current.path = line.slice("rename to ".length);
      } else if (line.startsWith("@@")) {
        // The hunk header names the enclosing declaration (`@@ … @@ export const x = [`),
        // so edits inside a declaration's body still match its name.
        const context = /^@@[^@]*@@ ?(.*)$/.exec(line)?.[1];
        if (context) current.lines.push(context);
      } else if ((line.startsWith("+") && !line.startsWith("+++")) || (line.startsWith("-") && !line.startsWith("---"))) {
        current.lines.push(line.slice(1));
      }
    }
    flush();
    commits.push({ hash, subject, authored_at, files });
  }
  return commits;
}

/** What to look for in a commit's changed lines; null means any change to the file counts. */
function needleFor(item: ReviewItem): string | null {
  const last = item.id.slice(item.id.lastIndexOf(":") + 1);
  // A Vue component is its whole file.
  if (item.kind === "export" && (item.after ?? item.before)?.kind === "component") return null;
  switch (item.kind) {
    case "migration":
    case "schema":
    case "doc":
      return null;
    case "column":
      return last.slice(last.indexOf(".") + 1);
    case "route":
      return (item.after ?? item.before)?.title ?? null;
    case "test":
      return item.name.slice(item.name.lastIndexOf(" > ") + 3);
    case "dependency":
      return item.name;
    default:
      return last;
  }
}

/**
 * Set `commits` on each item: the hashes (oldest first) of branch commits
 * that changed it.
 */
export function attachCommits(items: ReviewItem[], commits: BranchCommit[]): void {
  // Paths connected by renames, so a commit before a move still matches.
  const alias = new Map<string, Set<string>>();
  const group = (p: string) => {
    let g = alias.get(p);
    if (!g) alias.set(p, (g = new Set([p])));
    return g;
  };
  for (const c of commits) {
    for (const f of c.files) {
      if (!f.old_path) continue;
      const a = group(f.old_path);
      const b = group(f.path);
      if (a === b) continue;
      for (const p of b) {
        a.add(p);
        alias.set(p, a);
      }
    }
  }
  const byPath = new Map<string, Array<{ commit: BranchCommit; file: CommitFileChange }>>();
  for (const c of commits) {
    for (const f of c.files) {
      for (const p of new Set([f.path, f.old_path].filter((x): x is string => !!x))) {
        byPath.set(p, [...(byPath.get(p) ?? []), { commit: c, file: f }]);
      }
    }
  }
  for (const item of items) {
    const paths = new Set<string>();
    for (const p of [item.after?.file_path, item.before?.file_path]) {
      if (p) for (const a of alias.get(p) ?? [p]) paths.add(a);
    }
    const needle = needleFor(item);
    const hits = new Set<string>();
    for (const p of paths) {
      for (const { commit, file } of byPath.get(p) ?? []) {
        if (needle === null || file.added || file.deleted || file.text.includes(needle)) hits.add(commit.hash);
      }
    }
    item.commits = commits.filter((c) => hits.has(c.hash)).map((c) => c.hash);
  }
}
