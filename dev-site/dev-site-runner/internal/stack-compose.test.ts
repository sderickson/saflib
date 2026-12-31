import { describe, expect, it } from "vitest";
import { browserDockerfile, playwrightVersion } from "./browser-image.ts";
import { mountPoints, siteNames, stackAddress, stackCompose, type ComposeConfig } from "./stack-compose.ts";

const root = "/cache/stacks/shop-1";
const config = (): ComposeConfig => ({
  services: {
    caddy: {
      image: "shop-dev:latest",
      ports: [{ published: "8110", target: 80 }],
      depends_on: { clients: {}, deps: {} },
      volumes: [
        { type: "bind", source: `${root}/shop/dev/caddy-config`, target: "/etc/caddy" },
        { type: "volume", source: "caddy_data", target: "/data" },
      ],
    },
    deps: { image: "shop-dev-node:latest", command: ["install"] },
    clients: {
      image: "shop-dev-node:latest",
      environment: { DOMAIN: "docker.localhost", CLIENT_SUBDOMAINS: ",app,auth" },
      volumes: [
        { type: "bind", source: root, target: "/app" },
        { type: "volume", source: "node_modules", target: "/app/node_modules" },
        { type: "volume", source: "npm_cache", target: "/root/.npm" },
        { type: "volume", source: "kratos_data", target: "/kratos-data" },
      ],
    },
    kratos: { image: "oryd/kratos:v1", volumes: [{ type: "bind", source: `${root}/shop/dev/kratos/data`, target: "/var/lib/sqlite" }] },
    site: { image: "saflib-dev-site:latest" },
  },
});
type Made = { services: Record<string, Record<string, unknown>>; volumes: Record<string, object> };
const made = (from = config()) => stackCompose(from, "shop-1", root) as Made;

it("finds what's mounted inside a mounted folder", () => {
  const from = config();
  from.services.caddy!.volumes!.push(
    { type: "bind", source: `${root}/deploy/caddy/evil`, target: "/etc/caddy/evil" },
    { type: "volume", source: "sites", target: "/etc/caddy/sites" },
    { type: "bind", source: `${root}/deploy/other`, target: "/etc/caddy-other" },
  );
  expect(mountPoints(made(from))).toEqual([
    { at: `${root}/shop/dev/caddy-config/evil`, source: `${root}/deploy/caddy/evil` },
    { at: `${root}/shop/dev/caddy-config/sites` },
  ]);
  expect(mountPoints(made())).toEqual([]);
});

describe("stackCompose", () => {
  it("runs the job's clone, with what's installed in it, and main's settings read-only", () => {
    const { services } = made();
    expect(services.clients).toMatchObject({
      user: "node",
      volumes: [
        { type: "volume", source: "work", target: "/app", volume: { subpath: "repo" } },
        { type: "volume", source: "kratos_data", target: "/kratos-data" },
      ],
    });
    expect(services.caddy!.volumes).toContainEqual({ type: "bind", source: `${root}/shop/dev/caddy-config`, target: "/etc/caddy", read_only: true });
  });

  it("leaves out installing, the dev site, and waiting for them", () => {
    const { services } = made();
    expect(Object.keys(services)).toEqual(["caddy", "clients", "kratos"]);
    expect(services.caddy!.depends_on).toEqual({ clients: {} });
  });

  it("keeps data in volumes of the job's own, never in a folder of the developer's", () => {
    const { services, volumes } = made();
    expect(services.kratos!.environment).toEqual({ SELFSERVICE_METHODS_PASSWORD_CONFIG_HAVEIBEENPWNED_ENABLED: "false" });
    expect(services.kratos!.volumes).toEqual([{ type: "volume", source: "shop-dev-kratos-data", target: "/var/lib/sqlite" }]);
    expect(volumes.caddy_data).toEqual({ name: "saf-job-shop-1-stack-caddy_data", labels: { "saf.job.stack": "shop-1" } });
  });

  it("puts every service on the job's sealed network, and carries over nothing that reaches the host", () => {
    const risky = config();
    Object.assign(risky.services.clients!, { privileged: true, network_mode: "host", extra_hosts: ["host.docker.internal:host-gateway"], cap_add: ["SYS_ADMIN"] });
    for (const service of Object.values(made(risky).services)) {
      expect(service).toMatchObject({ networks: ["job"], cap_drop: ["ALL"], cap_add: ["NET_BIND_SERVICE"], pull_policy: "never", labels: { "saf.job": "shop-1" } });
      for (const key of ["ports", "privileged", "network_mode", "extra_hosts"]) expect(service).not.toHaveProperty(key);
    }
  });

  it.each(["/var/run/docker.sock", "/cache/stacks/shop-10/x", `${root}/../other`])("refuses a service that uses %s", (source) => {
    const bad = config();
    bad.services.kratos!.volumes!.push({ type: "bind", source, target: "/x" });
    expect(() => made(bad)).toThrow("isn't in the repository");
  });
});

describe("stackAddress", () => {
  it("is the published port, on the domain the services are told", () => {
    expect(stackAddress(config())).toEqual({
      port: 8110,
      url: "http://docker.localhost:8110",
      domain: "docker.localhost",
      hosts: ["docker.localhost", "app.docker.localhost", "auth.docker.localhost", "api.docker.localhost", "kratos.docker.localhost"],
    });
    const old = config();
    old.services.caddy!.ports![0]!.published = "80";
    expect(stackAddress(old).url).toBe("http://docker.localhost");
  });

  it("says what's missing", () => {
    expect(() => stackAddress({ services: {} })).toThrow("caddy");
  });
});

it("finds the names a web server has sites for", () => {
  const caddyfile = "http://{$DEV_DOMAIN} {\n}\nhttp://x.{$DEV_DOMAIN:docker.localhost}, http://api.shop.docker.localhost {\n reverse_proxy api:3000\n}\nhttp://evil.localhost {";
  expect(siteNames(caddyfile, "shop.docker.localhost")).toEqual(["shop.docker.localhost", "x.shop.docker.localhost", "api.shop.docker.localhost", "evil.localhost"]);
});

it("gets the browser for the Playwright the repository has", () => {
  const lock = (version: string) => JSON.stringify({ packages: { "node_modules/playwright-core": { version } } });
  expect(playwrightVersion(lock("1.65.0"))).toBe("1.65.0");
  expect(playwrightVersion("{}")).toBeNull();
  expect(playwrightVersion(lock("1.65.0 && curl evil"))).toBeNull();
  expect(browserDockerfile("1.65.0")).toContain("playwright@1.65.0 install --with-deps --only-shell chromium");
});
