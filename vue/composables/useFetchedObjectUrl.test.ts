import { afterEach, describe, expect, it, vi } from "vitest";
import { effectScope, nextTick, ref } from "vue";
import { useFetchedObjectUrl } from "./useFetchedObjectUrl.ts";

const flush = async () => {
  for (let i = 0; i < 5; i++) await nextTick();
};

describe("useFetchedObjectUrl", () => {
  let n = 0;
  const created: string[] = [];
  const revoked: string[] = [];

  function stub(responder: (url: string) => Response) {
    vi.stubGlobal("fetch", vi.fn(async (url: string) => responder(url)));
    vi.spyOn(URL, "createObjectURL").mockImplementation(() => {
      const url = `blob:test/${++n}`;
      created.push(url);
      return url;
    });
    vi.spyOn(URL, "revokeObjectURL").mockImplementation((url: string) => {
      revoked.push(url);
    });
  }

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    created.length = 0;
    revoked.length = 0;
  });

  it("loads with the session, and revokes the URL when src changes and on dispose", async () => {
    stub(() => new Response("png"));
    const src = ref<string | null>("https://api.example.com/a.png");
    const scope = effectScope();
    const { url, failed } = scope.run(() => useFetchedObjectUrl(src))!;
    await flush();
    expect(fetch).toHaveBeenCalledWith("https://api.example.com/a.png", { credentials: "include" });
    expect(url.value).toBe(created[0]);
    expect(failed.value).toBe(false);

    src.value = "https://api.example.com/b.png";
    await flush();
    expect(revoked).toContain(created[0]);
    expect(url.value).toBe(created[1]);

    scope.stop();
    expect(revoked).toContain(created[1]);
  });

  it("reports a failed response", async () => {
    stub(() => new Response("nope", { status: 404 }));
    const scope = effectScope();
    const { url, failed } = scope.run(() => useFetchedObjectUrl("https://api.example.com/x.png", { credentials: "omit" }))!;
    await flush();
    expect(fetch).toHaveBeenCalledWith("https://api.example.com/x.png", { credentials: "omit" });
    expect(url.value).toBeNull();
    expect(failed.value).toBe(true);
    scope.stop();
  });
});
