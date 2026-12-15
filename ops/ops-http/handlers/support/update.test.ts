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

describe("PATCH /ops/support/tickets/:id", () => {
  it("sets the assignee, verifier and work status", async () => {
    const { app, auth } = await setup(fakeSupportSource().source);
    const response = await request(app)
      .patch("/ops/support/tickets/t1")
      .set("Authorization", auth)
      .send({ assignee_user_id: "admin-1", verifier_user_id: "admin-2", work_status: "in_progress" });
    expect(response.status).toBe(200);
    expect(response.body.ticket).toMatchObject({ assignee_user_id: "admin-1", verifier_user_id: "admin-2", work_status: "in_progress" });
  });

  it("needs ops:support", async () => {
    const { app, auth } = await setup(fakeSupportSource().source, ["ops:read"]);
    expect((await request(app).patch("/ops/support/tickets/t1").set("Authorization", auth).send({ work_status: "assigned" })).status).toBe(403);
  });

  it("404s for an unknown ticket", async () => {
    const { app, auth } = await setup(fakeSupportSource().source);
    expect((await request(app).patch("/ops/support/tickets/nope").set("Authorization", auth).send({ work_status: "assigned" })).status).toBe(404);
  });
});
