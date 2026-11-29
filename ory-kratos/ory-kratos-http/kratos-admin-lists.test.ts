import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchAllKratosPages, fetchKratosIdentitiesByIds, nextKratosPageUrl } from "./kratos-admin-lists.ts";

describe("fetchKratosIdentitiesByIds", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  const uuid = (n: number) =>
    `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

  it("dedupes, skips non-uuid ids, and chunks requests", async () => {
    vi.stubEnv("KRATOS_ADMIN_API_URL", "http://kratos.test");
    const fetchMock = vi.fn().mockImplementation(async (url: string) => ({
      ok: true,
      json: async () =>
        new URL(url).searchParams.getAll("ids").map((id) => ({ id })),
    }));
    vi.stubGlobal("fetch", fetchMock);

    const ids = [
      ...Array.from({ length: 150 }, (_, i) => uuid(i)),
      uuid(0),
      "ops_token:abc",
    ];
    const result = await fetchKratosIdentitiesByIds(ids);

    expect(result.ok).toBe(true);
    expect(result.ok && result.identities).toHaveLength(150);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(String(fetchMock.mock.calls[0]![0])).toContain("page_size=100");
  });

  it("reports the status when Kratos fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 503 }));
    await expect(fetchKratosIdentitiesByIds([uuid(1)])).resolves.toEqual({
      ok: false,
      status: 503,
    });
  });

  it("makes no request when no id could be a Kratos id", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await expect(fetchKratosIdentitiesByIds(["system"])).resolves.toEqual({
      ok: true,
      identities: [],
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("fetchAllKratosPages", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("follows rel=next until a page has no next link", async () => {
    vi.stubEnv("KRATOS_ADMIN_API_URL", "http://kratos.test");
    const pages: Record<string, { body: unknown[]; link: string | null }> = {
      "/admin/identities?page_size=2": {
        body: [{ id: "a" }, { id: "b" }],
        link: '</admin/identities?page_size=2&page_token=x>; rel="first",</admin/identities?page_size=2&page_token=p2>; rel="next"',
      },
      "/admin/identities?page_size=2&page_token=p2": { body: [{ id: "c" }], link: null },
    };
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        const page = pages[url.replace("http://kratos.test", "")]!;
        return { ok: true, json: async () => page.body, headers: new Headers(page.link ? { link: page.link } : {}) };
      }),
    );
    const result = await fetchAllKratosPages("/admin/identities?page_size=2");
    expect(result).toEqual({ ok: true, items: [{ id: "a" }, { id: "b" }, { id: "c" }] });
  });

  it("parses only the next link", () => {
    expect(nextKratosPageUrl('</a>; rel="first",</b>; rel="next"')).toBe("/b");
    expect(nextKratosPageUrl('</a>; rel="first"')).toBeNull();
    expect(nextKratosPageUrl(null)).toBeNull();
  });
});
