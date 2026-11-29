/**
 * A fake Kratos admin API for tests: a real HTTP server on a random local
 * port, serving identities and sessions from memory. Point
 * `KRATOS_ADMIN_API_URL` at `url` and the code under test talks to it over
 * HTTP, unchanged; nothing is mocked. `stop()` makes Kratos "unreachable".
 */
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";

export interface FakeKratosIdentity {
  id: string;
  state?: string;
  created_at?: string;
  traits: { email?: string } & Record<string, unknown>;
  verifiable_addresses?: Array<{ verified: boolean } & Record<string, unknown>>;
  credentials?: Record<string, { identifiers?: string[] }>;
}

export interface FakeKratosSession {
  identity: { id: string };
  authenticated_at: string;
  active: boolean;
}

export interface FakeKratosAdmin {
  url: string;
  identities: FakeKratosIdentity[];
  sessions: FakeKratosSession[];
  stop(): Promise<void>;
}

export async function startFakeKratosAdmin(
  seed: { identities?: FakeKratosIdentity[]; sessions?: FakeKratosSession[] } = {},
): Promise<FakeKratosAdmin> {
  const state = { identities: [...(seed.identities ?? [])], sessions: [...(seed.sessions ?? [])] };
  const server: Server = createServer((req, res) => {
    const u = new URL(req.url ?? "/", "http://kratos.fake");
    const json = (body: unknown, status = 200) => {
      res.writeHead(status, { "content-type": "application/json" });
      res.end(JSON.stringify(body));
    };
    if (req.method !== "GET") return json({ error: { code: 405 } }, 405);
    if (u.pathname === "/admin/identities") {
      const ids = u.searchParams.getAll("ids");
      const identifier = u.searchParams.get("credentials_identifier")?.toLowerCase();
      let list = state.identities;
      if (ids.length) list = list.filter((i) => ids.includes(i.id));
      if (identifier) {
        list = list.filter((i) =>
          Object.values(i.credentials ?? {}).some((c) => c.identifiers?.some((x) => x.toLowerCase() === identifier)),
        );
      }
      return json(list);
    }
    if (u.pathname === "/admin/sessions") return json(state.sessions);
    const sessions = /^\/admin\/identities\/([^/]+)\/sessions$/.exec(u.pathname);
    if (sessions) return json(state.sessions.filter((s) => s.identity.id === decodeURIComponent(sessions[1]!)));
    const one = /^\/admin\/identities\/([^/]+)$/.exec(u.pathname);
    if (one) {
      const found = state.identities.find((i) => i.id === decodeURIComponent(one[1]!));
      return found ? json(found) : json({ error: { code: 404, message: "Unable to locate the resource" } }, 404);
    }
    return json({ error: { code: 404 } }, 404);
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address() as AddressInfo;
  return {
    url: `http://127.0.0.1:${port}`,
    get identities() {
      return state.identities;
    },
    get sessions() {
      return state.sessions;
    },
    stop: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}
