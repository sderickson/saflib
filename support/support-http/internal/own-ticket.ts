import createError from "http-errors";
import type { DbKey } from "@saflib/drizzle";
import { getSafContext } from "@saflib/node";
import { SupportTicketNotFoundError } from "@saflib/support-db";
import { getTicket } from "@saflib/support-db/queries/support-ticket/get-ticket";

/**
 * The signed-in user's id, or 401. Every `/support/*` route needs a session,
 * so this only fails if the route's security is misconfigured.
 */
export function currentUserId(): string {
  const userId = getSafContext().auth?.userId;
  if (!userId) throw createError(401);
  return userId;
}

/** The ticket if it's the signed-in user's; 404 otherwise, so ids don't leak. */
export async function getOwnTicket(dbKey: DbKey, id: string) {
  const userId = currentUserId();
  const { result, error } = await getTicket(dbKey, id);
  if (error) {
    switch (true) {
      case error instanceof SupportTicketNotFoundError:
        throw createError(404);
      default:
        throw error satisfies never;
    }
  }
  if (result.user_id !== userId) throw createError(404);
  return result;
}

/** Count one ticket or reply against the user's hourly limit; 429 when over. */
export function hitWriteLimit(limiter: { hit(key: string): boolean }, userId: string): void {
  if (!limiter.hit(userId)) throw createError(429, "Too many support requests; try again later.");
}
