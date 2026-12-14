import { describe, expect, it, vi, beforeEach } from "vitest";
import { baseSupportNotifier } from "./support.ts";
import type { EmailService } from "@saflib/email-service";
import type { SupportTicketEntity } from "@saflib/support-db";

const ticket = (overrides: Partial<SupportTicketEntity> = {}): SupportTicketEntity => ({
  id: "t1",
  user_id: "user",
  subject: "Secret subject",
  status: "waiting_on_user",
  assignee_user_id: null,
  work_status: "unassigned",
  work_status_changed_at: null,
  verifier_user_id: null,
  closed_by: null,
  email_updates: true,
  created_at: new Date(),
  updated_at: new Date(),
  last_user_message_at: null,
  last_staff_message_at: null,
  reminder_sent_at: null,
  user_read_at: null,
  ...overrides,
});

describe("baseSupportNotifier", () => {
  const sent: Parameters<EmailService["sendEmail"]>[0][] = [];
  const email = { isMocked: true, sendEmail: async (o) => (sent.push(o), { messageId: "", accepted: [], rejected: [], response: "" }) } as EmailService;
  const notifier = baseSupportNotifier(() => email, async (id) => `${id}@example.com`);
  beforeEach(() => {
    sent.length = 0;
    vi.stubEnv("ADMIN_EMAILS", "a@example.com,b@example.com");
  });

  it("emails the user a link, never the subject, when updates are on", async () => {
    await notifier.staffReplied(ticket());
    expect(sent).toHaveLength(1);
    expect(sent[0]!.to).toEqual(["user@example.com"]);
    expect(String(sent[0]!.html)).toContain("/support/t1");
    expect(String(sent[0]!.html)).not.toContain("Secret subject");
    await notifier.reminder(ticket({ email_updates: false }));
    expect(sent).toHaveLength(1);
  });

  it("tells the assignee, or every site admin when unassigned", async () => {
    await notifier.userWrote(ticket(), "created");
    expect(sent[0]!.to).toEqual(["a@example.com", "b@example.com"]);
    await notifier.userWrote(ticket({ assignee_user_id: "admin-2" }), "replied");
    expect(sent[1]!.to).toEqual(["admin-2@example.com"]);
    expect(sent[1]!.subject).toBe("A user replied to a support ticket");
  });
});
