/** Products for working on the dev site's Ops page: their ops APIs answer, and nothing is behind them. */
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import path from "node:path";

const tile = (key: string, label: string, value: string, tone = "ok") => ({ key, group: "system", label, value, detail: "", tone });
const healthy = [tile("health", "Health checks", "All pass"), tile("alerts", "Alerts", "None firing"), tile("issues", "Issues", "None open"), tile("backups", "Backups", "Recent")];
const issues = tile("issues", "Issues", "2 open issues", "bad");

/** Starts two products that share a repository, `shop`, and one that's down. Writes `opsDir` as `saf-dev-site up` does. */
export async function startPretendOps({ opsDir, shop }: { opsDir: string; shop: string }): Promise<{ close: () => void }> {
  const before = execFileSync("git", ["rev-parse", "main~1"], { cwd: shop, encoding: "utf8" }).trim();
  const ago = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();
  const products = [
    { id: "shop", name: "Shop", repo: "shop", tiles: healthy.map((each) => (each.key === "issues" ? issues : each)), attention: [{ kind: "issues", key: "issues", summary: "2 open issues: Checkout failed", tone: "bad" }], deployed: { at: ago(2), commit: before } },
    { id: "blog", name: "Blog", repo: "shop", tiles: healthy, attention: [], deployed: { at: ago(9), commit: `${before}-dirty` } },
    { id: "forum", name: "Forum", repo: "forum" },
  ];
  const server = createServer((req, res) => {
    const [, id, , route] = new URL(req.url!, "http://localhost").pathname.split("/");
    const product = products.find((each) => each.id === id);
    const body = product?.deployed && { digest: { digest: { summary: { attention: product.attention }, tiles: product.tiles } }, deploys: { deploys: [{ started_at: product.deployed.at, released_at: product.deployed.at, release_commit_root: product.deployed.commit }] } }[route!];
    res.writeHead(body ? 200 : product?.deployed ? 404 : 502, { "content-type": "application/json" }).end(JSON.stringify(body ?? {}));
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const api = (id: string) => `http://127.0.0.1:${(server.address() as AddressInfo).port}/${id}`;
  mkdirSync(opsDir, { recursive: true });
  const write = (name: string, value: unknown) => writeFileSync(path.join(opsDir, `${name}.json`), JSON.stringify(value));
  write("products", { products: products.map(({ id, name, repo }) => ({ id, name, repo, api: api(id), admin: null })) });
  for (const { id } of products) write(id, { api: api(id), token: "pretend", expires_at: "2999-01-01T00:00:00.000Z", scopes: ["ops:read"] });
  return { close: () => server.close() };
}
