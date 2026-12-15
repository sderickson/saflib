import { describe, expect, it } from "vitest";
import request from "supertest";
import { createToken, opsDb, type OpsTokenScope } from "@saflib/ops-db";
import { throwError } from "@saflib/utils";
import { createApp } from "../../http.ts";
import type { OpsSupportSource } from "../../support/source.ts";
import { fakeSupportSource } from "./_fake-source.ts";

async function setup(support?: OpsSupportSource, scopes: OpsTokenScope[] = ["ops:read"]) {
  const dbKey = opsDb.connect();
  const app = createApp({ dbKey, support });
  const { token } = await throwError(createToken(dbKey, { name: "support agent", scopes, createdBy: null }));
  return { app, auth: `Bearer ${token}` };
}

describe("GET /ops/support/tickets/:id/attachments/:attachmentId", () => {
  it("sends an approved file as a download", async () => {
    const { app, auth } = await setup(fakeSupportSource().source);
    const response = await request(app).get("/ops/support/tickets/t1/attachments/a1").set("Authorization", auth).buffer(true);
    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toBe("image/png");
    expect(response.headers["content-disposition"]).toMatch(/^attachment;/);
  });

  it("refuses a file no admin approved", async () => {
    const { app, auth } = await setup(fakeSupportSource().source);
    expect((await request(app).get("/ops/support/tickets/t1/attachments/a2").set("Authorization", auth)).status).toBe(403);
  });

  it("404s for an unknown attachment", async () => {
    const { app, auth } = await setup(fakeSupportSource().source);
    expect((await request(app).get("/ops/support/tickets/t1/attachments/nope").set("Authorization", auth)).status).toBe(404);
  });
});
