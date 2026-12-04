import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { DbKey } from "@saflib/drizzle";
import { throwError } from "@saflib/utils";
import { ingestLogLines, listLogs, listTemplates, logsDb } from "./index.ts";

describe("ingestLogLines", () => {
  let dbKey: DbKey;
  beforeEach(() => {
    dbKey = logsDb.connect();
  });
  afterEach(() => {
    logsDb.disconnect(dbKey);
  });

  it("writes lines at their own time, redacted and templated, with their context", async () => {
    const ts = new Date("2026-12-01T10:00:00Z");
    const written = ingestLogLines(dbKey, [
      {
        ts,
        level: "error",
        service_name: "caddy",
        request_id: "r-edge-1",
        context_kind: "request",
        context_id: "r-edge-1",
        message: "GET api.example.com/x 502 in 12ms",
        fields: { note: "contact someone@example.com" },
      },
      { ts, level: "warn", service_name: "kratos", message: "courier: could not send" },
    ]);
    expect(written).toBe(2);

    const { entries } = await throwError(listLogs(dbKey, { contextId: "r-edge-1" }));
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({
      service_name: "caddy",
      level: "error",
      level_num: 0,
      ts,
      context_kind: "request",
    });
    expect(JSON.stringify(entries[0]!.fields)).not.toContain("someone@example.com");
    expect(entries[0]!.redactions).toBe(1);

    const templates = await throwError(listTemplates(dbKey, { since: new Date(0) }));
    expect(templates.map((t) => t.service_name).sort()).toEqual(["caddy", "kratos"]);
  });

  it("writes nothing for an empty batch", () => {
    expect(ingestLogLines(dbKey, [])).toBe(0);
  });
});
