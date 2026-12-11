import { afterEach, describe, expect, it, vi } from "vitest";
import { call } from "./review-site.ts";

function networkError(code: string): Error {
  return new TypeError("fetch failed", { cause: Object.assign(new Error("socket"), { code }) });
}

describe("call", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("retries once when a request fails on a stale connection", async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(networkError("UND_ERR_SOCKET"))
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    expect(await call("http://localhost:3199/api/review/narrative", undefined, 0)).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("names the underlying error when the retry fails too", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(networkError("ECONNREFUSED")));

    await expect(call("http://localhost:3199/api/review/narrative", undefined, 0)).rejects.toThrow(
      "Couldn't reach a dev site at http://localhost:3199 (ECONNREFUSED)",
    );
  });
});
