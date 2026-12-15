import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import type { DbKey } from "@saflib/drizzle";
import { supportDbManager } from "#instances.ts";
import { fileTestTicket } from "../../test-helpers/tickets.ts";
import { getTicket } from "./get-ticket.ts";
import { markTicketsDeployed } from "./mark-deployed.ts";
import { updateTicket } from "./update-ticket.ts";

describe("markTicketsDeployed", () => {
  let dbKey: DbKey;
  beforeAll(() => {
    dbKey = supportDbManager.connect();
  });
  afterAll(() => {
    supportDbManager.disconnect(dbKey);
  });
  beforeEach(() => {
    supportDbManager.clearAllTablesForTests(dbKey);
  });

  const statusOf = async (id: string) => (await getTicket(dbKey, id)).result?.work_status;

  it("marks in-progress and assigned tickets a newer commit named", async () => {
    const { ticket: inProgress } = await fileTestTicket(dbKey);
    const { ticket: assigned } = await fileTestTicket(dbKey);
    const { ticket: unassigned } = await fileTestTicket(dbKey);
    await updateTicket(dbKey, inProgress.id, { work_status: "in_progress" });
    await updateTicket(dbKey, assigned.id, { work_status: "assigned" });
    const later = new Date(Date.now() + 60_000);

    const { result } = await markTicketsDeployed(dbKey, [
      { id: inProgress.id, committedAt: later },
      { id: assigned.id, committedAt: later },
      { id: unassigned.id, committedAt: later },
      { id: "no-such-ticket", committedAt: later },
    ]);

    expect(result?.map((t) => t.id).sort()).toEqual([inProgress.id, assigned.id].sort());
    expect(await statusOf(inProgress.id)).toBe("deployed");
    expect(await statusOf(unassigned.id)).toBe("unassigned");
  });

  it("leaves a ticket kicked back after the commit that named it", async () => {
    const { ticket } = await fileTestTicket(dbKey);
    const commitBefore = new Date(Date.now() - 60_000);
    await updateTicket(dbKey, ticket.id, { work_status: "in_progress" });

    const { result } = await markTicketsDeployed(dbKey, [{ id: ticket.id, committedAt: commitBefore }]);
    expect(result).toEqual([]);
    expect(await statusOf(ticket.id)).toBe("in_progress");

    // A newer commit for the same ticket in the same deploy wins.
    const { result: again } = await markTicketsDeployed(dbKey, [
      { id: ticket.id, committedAt: commitBefore },
      { id: ticket.id, committedAt: new Date(Date.now() + 60_000) },
    ]);
    expect(again).toHaveLength(1);
  });
});
