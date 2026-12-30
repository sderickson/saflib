import type { JobTarget } from "./runner.ts";

/** The id a triage job is started with, in place of a repository's. */
export const TRIAGE = "triage";

/** Work a triage job suggests, for the developer to start or do. */
export interface JobProposal {
  /** Given by its agent, and kept when it writes the list again. */
  id: string;
  /** The repository to start a job on; null for something the developer has to do. */
  target: string | null;
  title: string;
  /** The job's first message, or what the developer should do. */
  message: string;
  /** The ops items it's about, in words. */
  items: string[];
  /** Products and repositories its message names though it's for saflib, which is public. */
  names: string[];
  /** The job that was started from it. */
  job: string | null;
}

interface Written {
  id: string;
  target: string;
  title: string;
  message: string;
  items: string[];
}

const MAX_PROPOSALS = 50;
const LONGEST = { target: 100, title: 200, message: 20_000 };

/** What's wrong with an entry as the agent wrote it; null when nothing is. */
function wrongWith(entry: unknown): string | null {
  if (typeof entry !== "object" || entry === null) return "isn't an object";
  const { id, items, ...rest } = entry as Record<string, unknown>;
  if (typeof id !== "string" || !/^[a-z0-9][a-z0-9-]{0,60}$/.test(id)) return `needs an "id" of lowercase letters, digits and dashes, up to 61 of them`;
  for (const [field, longest] of Object.entries(LONGEST)) {
    const value = rest[field];
    if (typeof value !== "string" || !value.trim()) return `needs a "${field}"`;
    if (value.length > longest) return `has a "${field}" longer than ${longest} characters`;
  }
  if (!Array.isArray(items) || !items.every((item) => typeof item === "string")) return `needs "items", a list of strings`;
  return null;
}

/** What an agent writes for something only the developer can do. */
const YOU = "you";

/**
 * Reads the list a triage agent wrote. `problem` says what the agent should
 * fix in it. What was started from a proposal in the `before` list stays
 * with the one that has its id.
 */
export function parseProposals(json: string, targets: JobTarget[], before: JobProposal[]): { proposals: JobProposal[] } | { problem: string } {
  let value: unknown;
  try {
    value = JSON.parse(json);
  } catch (error) {
    return { problem: `It isn't JSON: ${(error as Error).message}` };
  }
  if (!Array.isArray(value)) return { problem: "It isn't a JSON array." };
  if (value.length > MAX_PROPOSALS) return { problem: `It has more than ${MAX_PROPOSALS} entries.` };
  for (const [n, entry] of value.entries()) {
    const wrong = wrongWith(entry);
    if (wrong) return { problem: `Entry ${n + 1} ${wrong}.` };
  }
  const entries = (value as Written[]).map(({ id, target, title, message, items }) => ({ id, target, title, message, items }));
  const ids = entries.map(({ id }) => id);
  const twice = ids.find((id, n) => ids.indexOf(id) !== n);
  if (twice) return { problem: `Two proposals have the id "${twice}".` };
  const known = [...targets.map(({ id }) => id), YOU];
  const stranger = entries.find(({ target }) => !known.includes(target));
  if (stranger) return { problem: `"${stranger.id}" has the target "${stranger.target}". It has to be one of: ${known.join(", ")}.` };

  const proposals = entries.map((proposal) => ({
    ...proposal,
    target: proposal.target === YOU ? null : proposal.target,
    names: proposal.target === "saflib" ? namesIn(`${proposal.title}\n${proposal.message}`, targets) : [],
    job: before.find(({ id }) => id === proposal.id)?.job ?? null,
  }));
  // The product jobs start on the latest saflib, so its fixes come first.
  const rank = ({ target }: JobProposal) => (target === "saflib" ? 0 : target ? 1 : 2);
  return { proposals: proposals.sort((a, b) => rank(a) - rank(b)) };
}

/** The products and repositories a text names. Ids and names can be everyday words, so it's for a person to judge. */
function namesIn(message: string, targets: JobTarget[]): string[] {
  const names = targets.filter(({ id }) => id !== "saflib").flatMap(({ name, products }) => [name, ...products.flatMap((product) => [product.name, product.id])]);
  const found = names.filter((name) => new RegExp(`(?<![\\w-])${name.replace(/[^\w\s-]/g, "\\$&")}(?![\\w-])`, "i").test(message));
  return found.filter((name, n) => found.findIndex((other) => other.toLowerCase() === name.toLowerCase()) === n);
}

/** Puts what a triage agent can't see for itself before the developer's message: the repositories, and the jobs there already are. */
export function triageMessage(message: string, targets: JobTarget[], jobs: { id: string; target: string; title: string }[]): string {
  const repos = targets.map(({ id, products }) =>
    id === "saflib" ? `- ${id}: /work/repo` : `- ${id}: /work/repos/${id}, with ${products.map((product) => `${product.name} (${product.id} in the ops API)`).join(", ")}`,
  );
  const underway = jobs.map(({ id, target, title }) => `- ${id}, on ${target}: ${title}`);
  return `The repositories, by the id to use as a proposal's target, and where each is, as on its main branch:\n\n${repos.join("\n")}\n\n${
    underway.length ? `Agents already have these jobs; don't propose what they cover:\n\n${underway.join("\n")}\n\n` : ""
  }${message}`;
}
