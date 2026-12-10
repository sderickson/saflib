import { afterEach, describe, expect, it, vi } from "vitest";
import { supportDb } from "@saflib/support-db";
import { throwError } from "@saflib/utils";
import { createTicket } from "@saflib/support-db/queries/support-ticket/create-ticket";
import { addMessage } from "@saflib/support-db/queries/support-message/add-message";
import { getTicket } from "@saflib/support-db/queries/support-ticket/get-ticket";
import type { SupportNotifier } from "#lib/notifier.ts";
import { runSupportAutoClose } from "./auto-close.ts";

const DAY = 24 * 60 * 60 * 1000;

function fakeNotifier() {
  const calls: string[] = [];
  const notifier: SupportNotifier = {
    staffReplied: async () => {},
    userWrote: async () => {},
    reminder: async (t) => void calls.push(`reminder:${t.id}`),
    autoClosed: async (t) => void calls.push(`closed:${t.id}`),
  };
  return { notifier, calls };
}

describe("runSupportAutoClose", () => {
  afterEach(() => vi.useRealTimers());

  it("reminds after a week waiting on the user, then closes a week later", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const start = new Date("2026-12-01T12:00:00.000Z");
    vi.setSystemTime(start);
    const dbKey = supportDb.connect();
    const { ticket } = await throwError(
      createTicket(dbKey, { userId: "u1", subject: "Help", body: "Broken", emailUpdates: true, context: { defaults: {}, product: {} } }),
    );
    await throwError(addMessage(dbKey, { ticketId: ticket.id, authorKind: "staff", authorUserId: "a1", body: "Try now?", status: "waiting_on_user" }));
    const { notifier, calls } = fakeNotifier();

    expect(await runSupportAutoClose({ dbKey, notifier, now: new Date(start.getTime() + 6 * DAY) })).toEqual({ reminded: [], closed: [] });
    expect(await runSupportAutoClose({ dbKey, notifier, now: new Date(start.getTime() + 7 * DAY) })).toEqual({ reminded: [ticket.id], closed: [] });
    expect(await runSupportAutoClose({ dbKey, notifier, now: new Date(start.getTime() + 13 * DAY) })).toEqual({ reminded: [], closed: [] });
    expect(await runSupportAutoClose({ dbKey, notifier, now: new Date(start.getTime() + 14 * DAY) })).toEqual({ reminded: [], closed: [ticket.id] });
    expect(calls).toEqual([`reminder:${ticket.id}`, `closed:${ticket.id}`]);
    expect(await throwError(getTicket(dbKey, ticket.id))).toMatchObject({ status: "closed", closed_by: "auto" });
  });

  it("leaves tickets waiting on staff alone, and a reply restarts the clock", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const start = new Date("2026-12-01T12:00:00.000Z");
    vi.setSystemTime(start);
    const dbKey = supportDb.connect();
    const { ticket: open } = await throwError(
      createTicket(dbKey, { userId: "u1", subject: "Open", body: "x", emailUpdates: true, context: { defaults: {}, product: {} } }),
    );
    const { ticket } = await throwError(
      createTicket(dbKey, { userId: "u1", subject: "Waiting", body: "x", emailUpdates: true, context: { defaults: {}, product: {} } }),
    );
    await throwError(addMessage(dbKey, { ticketId: ticket.id, authorKind: "staff", authorUserId: "a1", body: "?", status: "waiting_on_user" }));
    await runSupportAutoClose({ dbKey, now: new Date(start.getTime() + 7 * DAY) });
    vi.setSystemTime(start.getTime() + 8 * DAY);
    await throwError(addMessage(dbKey, { ticketId: ticket.id, authorKind: "staff", authorUserId: "a1", body: "Any luck?", status: "waiting_on_user" }));
    const result = await runSupportAutoClose({ dbKey, now: new Date(start.getTime() + 14 * DAY) });
    expect(result).toEqual({ reminded: [], closed: [] });
    expect(await throwError(getTicket(dbKey, open.id))).toMatchObject({ status: "open" });
  });
});
