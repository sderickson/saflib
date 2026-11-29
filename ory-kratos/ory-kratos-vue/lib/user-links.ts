/** Where a person's pages live in this admin app; each returns a router path. */
export interface UserLinks {
  user?: (id: string) => string;
  auditLog?: (id: string) => string;
  serverLogs?: (id: string) => string;
  /** Background jobs they started. */
  jobs?: (id: string) => string;
}

let links: UserLinks = {};

/**
 * Call once at admin startup so `UserRef` hover cards link to a person's
 * pages: their user page, audit log, server logs and the jobs they started.
 * Links left out aren't shown.
 */
export function configureUserLinks(next: UserLinks) {
  links = next;
}

/** The links `configureUserLinks` set (UserRef's hover card reads them). */
export function getUserLinks(): UserLinks {
  return links;
}
