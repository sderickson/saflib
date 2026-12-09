import { http, HttpResponse } from "msw";

/** Session and identity lookups the admin pages make (UserRef, "assigned to me", the assignee picker). */
export const adminKratosHandlers = [
  http.get("*/sessions/whoami", () =>
    HttpResponse.json({ id: "s", active: true, identity: { id: "admin-me", schema_id: "default", schema_url: "", traits: {} } }),
  ),
  http.post("*/admin/identities/lookup", () => HttpResponse.json({ identities: [] })),
  http.get("*/admin/identities", () =>
    HttpResponse.json({
      identities: [
        { id: "admin-me", email: "me@example.com", name: "Me", verified: true, state: "active", created_at: "2026-01-01T00:00:00Z", org: null, role: null, admin: true, mfa: true, last_sign_in_at: null },
        { id: "admin-2", email: "two@example.com", name: "Two", verified: true, state: "active", created_at: "2026-01-01T00:00:00Z", org: null, role: null, admin: true, mfa: true, last_sign_in_at: null },
        { id: "user-1", email: "u@example.com", name: "User", verified: true, state: "active", created_at: "2026-01-01T00:00:00Z", org: null, role: null, admin: false, mfa: false, last_sign_in_at: null },
      ],
      next_cursor: null,
      total: 3,
    }),
  ),
];
