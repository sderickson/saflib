import { readFile } from "node:fs/promises";
import http from "node:http";
import net from "node:net";

// Runs on its own inside a job's gateway container (see gateway-main.ts), so
// it imports nothing but Node.

/** What one job may reach. */
export interface GatewayConfig {
  /** Hosts HTTPS is passed through to, on port 443. */
  allowHosts: string[];
  /** Each product's saved ops session, `{api, token, expires_at}`, by the product's id: those of the job's repository. */
  opsSessionFiles: Record<string, string>;
}

/** The parts of a product's ops API a job can read. */
const OPS_SECTIONS = new Set([
  "alerts",
  "backups",
  "dependencies",
  "deploys",
  "digest",
  "health",
  "issues",
  "logs",
  "metrics",
  "security-scans",
]);

const OPS_TIMEOUT_MS = 15_000;

/**
 * A job container's only way out: HTTPS to the allowed hosts (as a `CONNECT`
 * proxy, so it sees where but not what), and `GET /<product>/ops/...` on the
 * API of a product in its repository, with a token the job never sees. Everything else is refused.
 */
export function createGateway(config: GatewayConfig): http.Server {
  const allowed = new Set(config.allowHosts.map((host) => `${host.toLowerCase()}:443`));

  const server = http.createServer((req, res) => {
    void answer(config, req).then(
      ({ status, body }) => {
        res.writeHead(status, { "content-type": "application/json" }).end(body);
      },
      () => {
        res.writeHead(502, { "content-type": "application/json" }).end(refusal("The ops API didn't answer."));
      },
    );
  });

  server.on("connect", (req, client: net.Socket, head: Buffer) => {
    client.on("error", () => client.destroy());
    const target = (req.url ?? "").toLowerCase();
    if (!allowed.has(target)) {
      client.end("HTTP/1.1 403 Forbidden\r\ncontent-length: 0\r\n\r\n");
      return;
    }
    const upstream = net.connect(443, target.slice(0, -":443".length), () => {
      client.write("HTTP/1.1 200 Connection Established\r\n\r\n");
      upstream.write(head);
      upstream.pipe(client);
      client.pipe(upstream);
    });
    upstream.on("error", () => client.destroy());
    client.on("close", () => upstream.destroy());
  });

  return server;
}

const refusal = (message: string) => JSON.stringify({ message });

async function answer(config: GatewayConfig, req: http.IncomingMessage): Promise<{ status: number; body: string }> {
  const url = URL.canParse(req.url ?? "", "http://gateway") ? new URL(req.url ?? "", "http://gateway") : null;
  const [, product = "", root, section] = url?.pathname.split("/") ?? [];
  if (!url || url.host !== "gateway" || root !== "ops" || !OPS_SECTIONS.has(section ?? "")) {
    return { status: 404, body: refusal("Not something a job can reach.") };
  }
  if (req.method !== "GET") return { status: 403, body: refusal("A job can only read here.") };
  const sessionFile = Object.hasOwn(config.opsSessionFiles, product) ? config.opsSessionFiles[product]! : null;
  if (!sessionFile) return { status: 404, body: refusal("That isn't a product in this job's repository.") };

  // Read each time, so a renewed sign-in is picked up.
  let session: { api: string; token: string; expires_at: string };
  try {
    session = JSON.parse(await readFile(sessionFile, "utf8"));
  } catch {
    return { status: 503, body: refusal("Not signed in to this product.") };
  }
  if (Date.parse(session.expires_at) <= Date.now()) {
    return { status: 503, body: refusal("The sign-in expired. Someone has to run saf-dev-site up again.") };
  }
  const upstream = await fetch(`${session.api}${url.pathname.slice(product.length + 1)}${url.search}`, {
    headers: { authorization: `Bearer ${session.token}`, accept: "application/json" },
    redirect: "manual",
    signal: AbortSignal.timeout(OPS_TIMEOUT_MS),
  });
  if (!upstream.headers.get("content-type")?.includes("json")) {
    return { status: 502, body: refusal(`The product answered HTTP ${upstream.status} without JSON.`) };
  }
  return { status: upstream.status, body: await upstream.text() };
}
