import { describe, it, expect } from "vitest";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { SCAN_IMAGES, type Exec } from "#internal/scan-tools.ts";
import { runRunScans, type RunScansDeps } from "./run-scans.ts";

const fixtures = path.join(import.meta.dirname, "../../internal/fixtures");

/** A fake `docker`/`npm` that writes each tool's fixture where the real one would. */
function fakeTools(overrides: { failTestssl?: boolean } = {}) {
  const calls: string[][] = [];
  const exec: Exec = async (command, args, options) => {
    calls.push([command, ...args]);
    const mount = (container: string) => {
      const v = args.find((a) => a.endsWith(`:${container}`) || a.endsWith(`:${container}:rw`))!;
      return v.split(":")[0]!;
    };
    const ok = { code: 0, stdout: "", stderr: "" };
    if (command === "npm") {
      if (options!.env!.DOMAIN) calls.push(["DOMAIN", options!.env!.DOMAIN]);
      copyFileSync(path.join(fixtures, "playwright.json"), options!.env!.PLAYWRIGHT_JSON_OUTPUT_NAME!);
      return { ...ok, code: 1 };
    }
    if (args[0] === "compose") return { ...ok, stdout: "ghcr.io/acme/acme-monolith:latest\nprom/node-exporter:v1.13.1\n" };
    if (args[0] === "pull") return ok;
    if (args[0] === "image") return { ...ok, stdout: "ghcr.io/acme/acme-monolith@sha256:abc\n" };
    const image = args.find((a) => /zap-stable|testssl|trivy|nmap/.test(a))!;
    if (image.includes("zap")) {
      const out = mount("/zap/wrk");
      copyFileSync(path.join(fixtures, "zap.json"), path.join(out, args[args.indexOf("-J") + 1]!));
      return { ...ok, code: 2 };
    }
    if (image.includes("testssl")) {
      if (overrides.failTestssl) return { code: 1, stdout: "", stderr: "Fatal error: Can't connect" };
      const name = args[args.indexOf("--jsonfile") + 1]!.replace("/out/", "");
      copyFileSync(path.join(fixtures, "testssl.json"), path.join(mount("/out"), name));
      return { ...ok, code: 3 };
    }
    if (image.includes("nmap")) {
      const name = args[args.indexOf("-oX") + 1]!.replace("/out/", "");
      copyFileSync(path.join(fixtures, "nmap.xml"), path.join(mount("/out"), name));
      return ok;
    }
    const name = args[args.indexOf("--output") + 1]!.replace("/out/", "");
    copyFileSync(path.join(fixtures, "trivy.json"), path.join(mount("/out"), name));
    return ok;
  };
  return { exec, calls };
}

function setup(config: object, overrides: { failTestssl?: boolean; env?: Record<string, string> } = {}) {
  const dir = mkdtempSync(path.join(tmpdir(), "run-scans-"));
  writeFileSync(path.join(dir, "scans.json"), JSON.stringify(config));
  writeFileSync(path.join(dir, "zap-ignore.tsv"), "10049\tIGNORE\t(cacheable)\n");
  writeFileSync(path.join(dir, "env.remote"), "CONTAINER_REGISTRY=ghcr.io/acme\n");
  writeFileSync(path.join(dir, "trivy.ignore"), "CVE-2026-1 exp:2027-01-11\n");
  const { exec, calls } = fakeTools(overrides);
  const posted: { url: string; token: string; body: { kind: string; target: string; status: string; image?: string; image_digest?: string } }[] = [];
  const lines: string[] = [];
  const deps: RunScansDeps = {
    exec,
    env: { SAF_OPS_URL: "https://api.acme.test", SAF_OPS_TOKEN: "safops_a", ...overrides.env },
    readFile: async (p) => readFileSync(p, "utf-8"),
    remove: async (p) => rmSync(p, { force: true }),
    exists: async (p) => existsSync(p),
    copyFile: async (a, b) => copyFileSync(a, b),
    makeOutDir: async (d) => void mkdirSync(d, { recursive: true }),
    fetch: (async (url: string, init: RequestInit) => {
      posted.push({ url, token: String((init.headers as Record<string, string>).authorization), body: JSON.parse(String(init.body)) });
      return new Response(JSON.stringify({ scan: { id: "s" } }), { status: 200 });
    }) as unknown as typeof fetch,
    out: (l) => lines.push(l),
    now: () => new Date("2026-11-29T12:00:00Z"),
  };
  const options = { config: path.join(dir, "scans.json"), out: path.join(dir, "out") };
  return { dir, deps, options, posted, lines, calls, cleanup: () => rmSync(dir, { recursive: true, force: true }) };
}

const productConfig = {
  zap: [{ host: "app.acme.test", rules: "zap-ignore.tsv" }],
  trivy: { composeFiles: ["docker-compose.prod.yaml"], envFile: "env.remote", strictPrefixes: ["$CONTAINER_REGISTRY/"], ignoreFile: "trivy.ignore" },
  canary: { dir: ".", env: { DOMAIN: "acme.test" } },
};

describe("runRunScans", () => {
  it("runs a product's scans and reports each, judging images by the strict prefix", async () => {
    const t = setup(productConfig);
    const code = await runRunScans({ ...t.options, commit: "abc123" }, t.deps);
    expect(code).toBe(0);
    expect(t.posted.map((p) => [p.body.kind, p.body.target, p.body.status])).toEqual([
      ["zap", "app.acme.test", "warn"],
      // Named without the tag, so a version bump reports into the same scan.
      ["trivy", "ghcr.io/acme/acme-monolith", "fail"],
      // Vendor images only warn.
      ["trivy", "prom/node-exporter", "warn"],
      ["canary", "production", "fail"],
    ]);
    expect(t.posted.every((p) => p.url === "https://api.acme.test/ops/security-scans" && p.token === "Bearer safops_a")).toBe(true);
    expect(t.posted[1]!.body.image_digest).toBe("sha256:abc");
    expect(t.posted[2]!.body.image).toBe("prom/node-exporter:v1.13.1");
    // The rules file was applied: the ignored alert isn't in the report.
    expect(t.lines).toContain("zap app.acme.test: warn (0 critical, 0 high, 0 medium, 2 low)");
    expect(t.calls.find((c) => c[1] === "compose")).toContain("--no-env-resolution");
    expect(t.calls).toContainEqual(["DOMAIN", "acme.test"]);
    // The ignore file is copied next to the reports, where Trivy's container sees it.
    expect(t.calls.find((c) => c.includes(SCAN_IMAGES.trivy))).toEqual(expect.arrayContaining(["--ignorefile", "/out/trivyignore"]));
    expect(readFileSync(path.join(t.options.out, "trivyignore"), "utf-8")).toContain("CVE-2026-1");
    t.cleanup();
  });

  it("reports a platform's scans to every product listed", async () => {
    const t = setup(
      {
        report: [
          { url: "https://api.acme.test", tokenEnv: "ACME_OPS_TOKEN" },
          { url: "https://api.beta.test", tokenEnv: "BETA_OPS_TOKEN" },
        ],
        nmap: [{ host: "203.0.113.10", target: "vm-1", allowedPorts: [22, 80, 443] }],
        testssl: ["acme.test"],
      },
      { env: { ACME_OPS_TOKEN: "safops_a", BETA_OPS_TOKEN: "safops_b" } },
    );
    expect(await runRunScans(t.options, t.deps), t.lines.join("\n")).toBe(0);
    expect(t.posted.map((p) => [p.body.kind, p.url, p.token])).toEqual([
      ["testssl", "https://api.acme.test/ops/security-scans", "Bearer safops_a"],
      ["testssl", "https://api.beta.test/ops/security-scans", "Bearer safops_b"],
      ["nmap", "https://api.acme.test/ops/security-scans", "Bearer safops_a"],
      ["nmap", "https://api.beta.test/ops/security-scans", "Bearer safops_b"],
    ]);
    t.cleanup();
  });

  it("keeps going when a scan can't run, and exits 1", async () => {
    const t = setup({ testssl: ["down.test"], zap: [{ host: "app.acme.test" }] }, { failTestssl: true });
    expect(await runRunScans(t.options, t.deps)).toBe(1);
    expect(t.lines).toContain("testssl down.test: couldn't run: testssl.sh wrote no report (exit 1): Fatal error: Can't connect");
    expect(t.posted.map((p) => p.body.kind)).toEqual(["zap"]);
    t.cleanup();
  });

  it("runs only the kinds asked for, and exits 1 on a failed scan with --exit-on-fail", async () => {
    const t = setup(productConfig);
    expect(await runRunScans({ ...t.options, only: "canary", exitOnFail: true }, t.deps)).toBe(1);
    expect(t.posted.map((p) => p.body.kind)).toEqual(["canary"]);
    t.cleanup();
  });

  it("prints instead of reporting on a dry run, needing no token", async () => {
    const t = setup({ canary: { dir: "." } }, { env: { SAF_OPS_TOKEN: "" } });
    expect(await runRunScans({ ...t.options, dryRun: true }, t.deps)).toBe(0);
    expect(t.posted).toEqual([]);
    expect(t.lines).toContain("canary production: fail (0 critical, 1 high, 0 medium, 0 low), not reported (dry run)");
    t.cleanup();
  });

  it("refuses to start without the tokens or with a bad config", async () => {
    const t = setup({ report: [{ url: "https://api.acme.test", tokenEnv: "ACME_OPS_TOKEN" }], canary: { dir: "." } });
    await expect(runRunScans(t.options, t.deps)).rejects.toThrow(/Set ACME_OPS_TOKEN/);
    await expect(runRunScans({ ...t.options, only: "burp" }, t.deps)).rejects.toThrow(/--only takes/);
    writeFileSync(t.options.config, JSON.stringify({ zaps: [] }));
    await expect(runRunScans(t.options, t.deps)).rejects.toThrow(/unknown key zaps/);
    t.cleanup();
  });
});
