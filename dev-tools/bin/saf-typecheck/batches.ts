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
