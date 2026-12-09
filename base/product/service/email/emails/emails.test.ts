import { describe, expect, it } from "vitest";
import { passwordReset } from "./password-reset.ts";
import { verifyEmail } from "./verify-email.ts";
import { supportTicketEmail } from "./support-ticket.ts";

describe("verifyEmail", () => {
  it("includes the verification code and optional link", () => {
    const { subject, html } = verifyEmail({
      verificationCode: "123456",
      verificationUrl: "http://account.docker.localhost/verification?flow=abc",
      expiresInMinutes: 15,
    });

    expect(subject).toBe("Verify your email address");
    expect(html).toContain("123456");
    expect(html).toContain("Verify email");
    expect(html).toContain("expires in 15 minutes");
  });
});

describe("passwordReset", () => {
  it("includes the recovery code", () => {
    const { subject, html } = passwordReset({
      recoveryCode: "654321",
      expiresInMinutes: 15,
    });

    expect(subject).toBe("Reset your password");
    expect(html).toContain("654321");
    expect(html).toContain("expires in 15 minutes");
  });
});

describe("supportTicketEmail", () => {
  it("links to the ticket without any message text", () => {
    const { subject, html, text } = supportTicketEmail({ kind: "reminder", link: "http://account.docker.localhost/support/t1?a=1&b=2", closesInDays: 7 });
    expect(subject).toBe("Is your support request resolved?");
    expect(html).toContain('href="http://account.docker.localhost/support/t1?a=1&amp;b=2"');
    expect(html).toContain("in 7 days");
    expect(text).toContain("Replies to this email aren't added");
  });

  it("tells staff to answer from admin", () => {
    expect(supportTicketEmail({ kind: "created", link: "http://admin/x" }).text).toContain("answer from admin");
  });
});
