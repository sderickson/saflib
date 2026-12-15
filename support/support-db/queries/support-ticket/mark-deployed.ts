import { supportDbManager } from "#instances.ts";
import type { ReturnsError } from "@saflib/utils";
import { queryWrapper } from "@saflib/drizzle";
import type { DbKey } from "@saflib/drizzle";
import { and, eq, inArray, isNull, lt, or } from "drizzle-orm";
import { supportTicketTable, type SupportTicketEntity } from "#schemas/support-ticket.ts";

/** A ticket a deployed commit named, and when that commit was made. */
export interface DeployedTicketRef {
  id: string;
  committedAt: Date;
}

/**
 * A deploy shipped commits naming these tickets: mark each one `deployed`
 * that's `assigned` or `in_progress` and whose work status last changed
 * before its commit (a fix kicked back after the commit stays where it is).
 * Unknown ids are skipped. Returns the tickets it changed.
 */
export const markTicketsDeployed = queryWrapper(
  async (dbKey: DbKey, refs: DeployedTicketRef[]): Promise<ReturnsError<SupportTicketEntity[], never>> => {
    const db = supportDbManager.get(dbKey)!;
    // The newest commit per ticket is the one that counts.
    const newest = new Map<string, Date>();
    for (const ref of refs) {
      const seen = newest.get(ref.id);
      if (!seen || ref.committedAt > seen) newest.set(ref.id, ref.committedAt);
    }
    const now = new Date();
    const changed: SupportTicketEntity[] = [];
    db.transaction(
      (tx) => {
        for (const [id, committedAt] of newest) {
          const row = tx
            .update(supportTicketTable)
            .set({ work_status: "deployed", work_status_changed_at: now, updated_at: now })
            .where(
              and(
                eq(supportTicketTable.id, id),
                inArray(supportTicketTable.work_status, ["assigned", "in_progress"]),
                or(
                  isNull(supportTicketTable.work_status_changed_at),
                  lt(supportTicketTable.work_status_changed_at, committedAt),
                ),
              ),
            )
            .returning()
            .get();
          if (row) changed.push(row);
        }
      },
      { behavior: "immediate" },
    );
    return { result: changed };
  },
);
