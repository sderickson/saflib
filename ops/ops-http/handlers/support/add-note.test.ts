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

describe("POST /ops/support/tickets/:id/notes", () => {
  it("posts a note under the token's name", async () => {
    const fake = fakeSupportSource();
    const { app, auth } = await setup(fake.source);
    const response = await request(app).post("/ops/support/tickets/t1/notes").set("Authorization", auth).send({ body: "Checked the logs." });
    expect(response.status).toBe(201);
    expect(response.body.note).toMatchObject({ body: "Checked the logs.", author_label: "support agent" });
  });

  it("404s for an unknown ticket", async () => {
    const { app, auth } = await setup(fakeSupportSource().source);
    expect((await request(app).post("/ops/support/tickets/nope/notes").set("Authorization", auth).send({ body: "x" })).status).toBe(404);
  });
});
