import { afterEach, describe, expect, it, vi } from "vitest";
import { Writable } from "node:stream";
import winston from "winston";
import { getSafReporters } from "./reporters.ts";
import { setServiceName } from "./context.ts";

describe("getSafReporters", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("logs startup code as the process, not with the test context, outside tests", () => {
    vi.stubEnv("NODE_ENV", "production");
    setServiceName("reporters-test");
    const { log } = getSafReporters();
    const lines: Record<string, unknown>[] = [];
    const transport = new winston.transports.Stream({
      stream: new Writable({ write: (_chunk, _enc, done) => done() }),
      format: winston.format((info) => (lines.push({ ...info }), info))(),
    });
    log.add(transport);
    try {
      log.info("starting");
    } finally {
      log.remove(transport);
    }
    expect(lines[0]).toMatchObject({ message: "starting", service_name: "reporters-test", subsystem_name: "reporters-test.init", context_kind: "process" });
    expect(JSON.stringify(lines[0])).not.toContain("test-id");
  });
});
