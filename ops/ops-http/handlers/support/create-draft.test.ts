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

describe("POST /ops/support/tickets/:id/drafts", () => {
  it("records the draft against the calling token", async () => {
    const fake = fakeSupportSource();
    const { app, auth } = await setup(fake.source);
    const response = await request(app)
      .post("/ops/support/tickets/t1/drafts")
      .set("Authorization", auth)
      .send({ body: "It should work now.", notes: "Fixed at 17:30." });
    expect(response.status).toBe(201);
    expect(response.body.draft).toMatchObject({ status: "pending", body: "It should work now." });
    expect(fake.writes[0]).toMatchObject({ kind: "draft", id: "t1", notes: "Fixed at 17:30.", author: { tokenName: "support agent" } });
  });

  it("needs ops:support", async () => {
    const { app, auth } = await setup(fakeSupportSource().source, ["ops:read"]);
    const response = await request(app).post("/ops/support/tickets/t1/drafts").set("Authorization", auth).send({ body: "x" });
    expect(response.status).toBe(403);
  });

  it("404s for an unknown ticket", async () => {
    const { app, auth } = await setup(fakeSupportSource().source);
    expect((await request(app).post("/ops/support/tickets/nope/drafts").set("Authorization", auth).send({ body: "x" })).status).toBe(404);
  });
});
