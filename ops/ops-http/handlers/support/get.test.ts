import { describe, expect, it } from "vitest";
import request from "supertest";
import { createToken, opsDb, type OpsTokenScope } from "@saflib/ops-db";
import { throwError } from "@saflib/utils";
import { createApp } from "../../http.ts";
import type { OpsSupportSource } from "../../support/source.ts";
import { fakeSupportSource } from "./_fake-source.ts";

async function setup(support?: OpsSupportSource, scopes: OpsTokenScope[] = ["ops:read", "ops:support"]) {
  const dbKey = opsDb.connect();
  const app = createApp({ dbKey, support });
  const { token } = await throwError(createToken(dbKey, { name: "support agent", scopes, createdBy: null }));
  return { app, auth: `Bearer ${token}` };
}

describe("GET /ops/support/tickets/:id", () => {
  it("returns the ticket, or 404", async () => {
    const { app, auth } = await setup(fakeSupportSource().source);
    const found = await request(app).get("/ops/support/tickets/t1").set("Authorization", auth);
    expect(found.status).toBe(200);
    expect(found.body.ticket.ticket.id).toBe("t1");
    expect((await request(app).get("/ops/support/tickets/nope").set("Authorization", auth)).status).toBe(404);
  });
});
