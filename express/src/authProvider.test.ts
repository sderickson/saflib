import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import express from "express";
import request from "supertest";
import { getSafContext, type Auth } from "@saflib/node";
import { setAuthProvider } from "./authProvider.ts";
import { makeContextMiddleware } from "./middleware/context.ts";
import { errorHandler } from "./middleware/errors.ts";
import { resolveAuthFromIdentityId } from "./resolveAuthFromIdentityId.ts";

const admin: Auth = {
  userId: "user-1",
  userEmail: "admin@example.com",
  isAdmin: true,
  emailVerified: true,
  mfaCompleted: true,
};

function app() {
  const server = express();
  server.use(makeContextMiddleware());
  server.get("/me", (_req, res) => {
    res.json({ auth: getSafContext().auth ?? null });
  });
  server.use(errorHandler);
  return server;
}

describe("setAuthProvider", () => {
  const resolveSession = vi.fn();
  const resolveIdentity = vi.fn();

  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
    resolveSession.mockReset();
    resolveIdentity.mockReset();
    setAuthProvider({ resolveSession, resolveIdentity });
  });

  afterEach(() => {
    setAuthProvider(undefined);
    vi.unstubAllGlobals();
  });

  it("uses the product's session", async () => {
    resolveSession.mockResolvedValue(admin);
    const res = await request(app()).get("/me");
    expect(res.body.auth).toEqual(admin);
  });

  it("is anonymous without a session, and never asks Kratos", async () => {
    resolveSession.mockResolvedValue(undefined);
    const res = await request(app())
      .get("/me")
      .set("x-kratos-authenticated-identity-id", "identity-1")
      .set("Cookie", "ory_kratos_session=forged");
    expect(res.body.auth).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("fails the request when the lookup fails", async () => {
    resolveSession.mockRejectedValue(new Error("database down"));
    const res = await request(app()).get("/me");
    expect(res.status).toBe(500);
  });

  it("resolves identities by id", async () => {
    resolveIdentity.mockResolvedValue(null);
    expect(await resolveAuthFromIdentityId("gone")).toBeNull();
    expect(resolveIdentity).toHaveBeenCalledWith("gone");
    expect(fetch).not.toHaveBeenCalled();
  });
});
