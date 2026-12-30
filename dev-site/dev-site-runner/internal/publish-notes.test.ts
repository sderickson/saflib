import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { publishNotes } from "./publish-notes.ts";

let server: Server;
let received: unknown;
let answer: { status: number; body: object };
let publish: ReturnType<typeof publishNotes>;

beforeEach(async () => {
  answer = { status: 200, body: {} };
  server = createServer(async (req, res) => {
    let body = "";
    for await (const chunk of req) body += chunk;
    received = JSON.parse(body);
    res.writeHead(answer.status).end(JSON.stringify(answer.body));
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  publish = publishNotes(`http://127.0.0.1:${(server.address() as AddressInfo).port}`);
});
afterEach(() => server.close());

describe("publishNotes", () => {
  it("saves them for the job's branch, in its repository", async () => {
    expect(await publish({ target: "shop", branch: "agent/shop-1" }, "# N")).toBeNull();
    expect(received).toEqual({ repo: "@shop", head: "agent/shop-1", markdown: "# N" });
    await publish({ target: "saflib", branch: "agent/saflib-1" }, "# N");
    expect(received).toEqual({ head: "agent/saflib-1", markdown: "# N" });
  });

  it("returns the notes' problems, and throws what the agent can't fix", async () => {
    answer = { status: 400, body: { message: "Check one option.", code: "NARRATIVE_PROBLEMS" } };
    expect(await publish({ target: "shop", branch: "b" }, "# N")).toBe("Check one option.");
    answer = { status: 400, body: { message: "Unknown ref", code: "GIT_COMMAND_FAILED" } };
    await expect(publish({ target: "shop", branch: "b" }, "# N")).rejects.toThrow("Unknown ref");
  });
});
