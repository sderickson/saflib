/** The result of a `@saflib/git` call, throwing its error: verify can't go on without git. */
export function must<T>(r: { result?: T; error?: Error }): T {
  if (r.error) throw r.error;
  return r.result as T;
}
