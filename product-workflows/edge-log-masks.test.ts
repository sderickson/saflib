import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// There's no caddy binary here, so this reads the filter out of the config and
// applies its patterns as JavaScript. It can't tell whether Caddy accepts the
// config.
const caddyDir = path.join(import.meta.dirname, "../base/platform/caddy");

function filterFields(file: string): string[] {
  const text = readFileSync(path.join(caddyDir, file), "utf8");
  return [...text.matchAll(/^\s*((?:request|resp_headers)>\S+ .+)$/gm)].map((m) => m[1]!);
}

const fields = filterFields("common.Caddyfile");

function mask(field: string, value: string): string {
  const line = fields.find((f) => f.startsWith(`${field} regexp `));
  const match = /regexp `\(\?i\)(.+)` (\S+)$/.exec(line ?? "");
  if (!match) throw new Error(`no regexp filter for ${field}`);
  return value.replace(new RegExp(match[1]!, "gi"), match[2]!.replace("${1}", "$1"));
}

describe("the edge's log masking", () => {
  it("is the same for access lines and Caddy's own lines", () => {
    expect(fields).toHaveLength(4);
    expect(filterFields("Caddyfile")).toEqual(fields);
  });

  describe.each(["request>uri", "request>headers>Referer", "resp_headers>Location"])("%s", (field) => {
    it("masks codes and tokens, keeping the rest of the URL", () => {
      expect(mask(field, "/verification?flow=f1&code=123456")).toBe("/verification?flow=f1&code=REDACTED");
      expect(mask(field, "https://auth.example.com/recovery?Token=abc&flow=f1#top")).toBe(
        "https://auth.example.com/recovery?Token=REDACTED&flow=f1#top",
      );
      expect(mask(field, "/self-service/logout?token=abc")).toBe("/self-service/logout?token=REDACTED");
      expect(mask(field, "/cb?session_token_exchange_code=a&return_to_code=b")).toBe(
        "/cb?session_token_exchange_code=REDACTED&return_to_code=REDACTED",
      );
    });

    it("masks a link nested in another parameter", () => {
      expect(mask(field, "/login?return_to=https%3A%2F%2Fx.com%2Fr%3Fcode%3D123456")).toBe(
        "/login?return_to=https%3A%2F%2Fx.com%2Fr%3Fcode%3DREDACTED",
      );
    });

    it("leaves other parameters and paths alone", () => {
      const url = "/code/token?flow=f1&error_code=4&tokens=2&return_to=%2Fhome";
      expect(mask(field, url)).toBe(url);
    });
  });

  it("drops the session token header", () => {
    expect(fields).toContain("request>headers>X-Session-Token delete");
  });
});
