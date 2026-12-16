import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { hashDirectory, makeReleaseStamp, parseTicketRefs, writeReleaseStamp } from "./release.ts";

function assets(files: Record<string, string>): string {
  const dir = mkdtempSync(path.join(tmpdir(), "release-"));
  for (const [rel, content] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    writeFileSync(path.join(dir, rel), content);
  }
  return dir;
}

describe("release stamp", () => {
  it("hashes paths and contents, so a config edit changes the hash", () => {
    const a = hashDirectory(assets({ "kratos/kratos.yml": "a", "env": "x" }));
    expect(hashDirectory(assets({ "env": "x", "kratos/kratos.yml": "a" }))).toBe(a);
    expect(hashDirectory(assets({ "kratos/kratos.yml": "b", "env": "x" }))).not.toBe(a);
    expect(hashDirectory(assets({ "kratos/other.yml": "a", "env": "x" }))).not.toBe(a);
  });

  it("ignores a previous stamp in the tree", () => {
    const dir = assets({ "env": "x" });
    const before = hashDirectory(dir);
    writeReleaseStamp(dir, makeReleaseStamp(dir, { commits: { root: "r", saflib: "s" }, tickets: [] }));
    expect(hashDirectory(dir)).toBe(before);
  });

  it("writes release/release.json", () => {
    const dir = assets({ "env": "x" });
    const out = mkdtempSync(path.join(tmpdir(), "release-out-"));
    const stamp = makeReleaseStamp(dir, {
      now: new Date("2026-11-09T00:00:00Z"),
      commits: { root: "abc", saflib: "def-dirty" },
      tickets: [{ id: "aQtH0jhrUo9l", committed_at: "2026-11-08T00:00:00.000Z" }],
    });
    const file = writeReleaseStamp(out, stamp);
    expect(file).toBe(path.join(out, "release", "release.json"));
    expect(JSON.parse(readFileSync(file, "utf8"))).toEqual({
      released_at: "2026-11-09T00:00:00.000Z",
      commits: { root: "abc", saflib: "def-dirty" },
      assets_hash: hashDirectory(dir),
      tickets: [{ id: "aQtH0jhrUo9l", committed_at: "2026-11-08T00:00:00.000Z" }],
    });
  });
});

describe("parseTicketRefs", () => {
  it("finds Support-Ticket lines with their commit times", () => {
    const log = [
      "2026-12-14T15:00:00-08:00\0Fax numbers export as ten digits\n\nSupport-Ticket: aQtH0jhrUo9l\n",
      "\n2026-12-14T14:00:00-08:00\0G-28 fix\n\nSupport ticket -hQGAPmGcbYC.\nSupport-Ticket: Mz_-DSBboP81\n",
      "\n2026-12-14T13:00:00-08:00\0Numbered\n\nSupport-Ticket: DESK-7\n",
      "\n2026-12-13T10:00:00-08:00\0Unrelated: mentions support tickets in prose\n",
    ].join("\x1e");
    expect(parseTicketRefs(log)).toEqual([
      { id: "aQtH0jhrUo9l", committed_at: "2026-12-14T23:00:00.000Z" },
      { id: "-hQGAPmGcbYC", committed_at: "2026-12-14T22:00:00.000Z" },
      { id: "Mz_-DSBboP81", committed_at: "2026-12-14T22:00:00.000Z" },
      { id: "DESK-7", committed_at: "2026-12-14T21:00:00.000Z" },
    ]);
  });
});
