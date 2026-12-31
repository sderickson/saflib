/** Projects per process: few enough to stay under 2 GB, many enough that starting processes doesn't add up. */
const BATCH_SIZE = 25;

/** The projects `tsc -b --dry --verbose` would check, in the order it would, which puts each after the ones it needs. */
export function outOfDate(listing: string): string[] {
  const all = [...listing.matchAll(/^ {4}\* (.+)$/gm)].map((match) => match[1]!);
  const done = new Set([...listing.matchAll(/Project '(.+?)' is up to date/g)].map((match) => match[1]!));
  return all.filter((project) => !done.has(project));
}

/** The batches to check first; none when a single run can do it all. */
export function batches(projects: string[]): string[][] {
  if (projects.length <= BATCH_SIZE) return [];
  const result: string[][] = [];
  for (let i = 0; i < projects.length; i += BATCH_SIZE) result.push(projects.slice(i, i + BATCH_SIZE));
  return result;
}

/**
 * Checks projects a batch at a time, and one that runs out of memory again
 * in halves: how much a batch needs depends on what's in it. What a batch
 * finished before it was killed is saved, so little is done twice. `check`
 * says how a batch was killed, or null when it wasn't. Returns the project
 * that can't be checked even by itself, if there is one.
 */
export function checkInBatches<Killed>(projects: string[], check: (batch: string[]) => Killed | null): { project: string; killed: Killed } | null {
  const queue = batches(projects);
  for (let batch = queue.shift(); batch; batch = queue.shift()) {
    const killed = check(batch);
    if (killed === null) continue;
    if (batch.length === 1) return { project: batch[0]!, killed };
    const half = Math.ceil(batch.length / 2);
    queue.unshift(batch.slice(0, half), batch.slice(half));
  }
  return null;
}
