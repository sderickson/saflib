import path from "node:path";

/** Where a runner reports: one product's API, and the env var holding its `ops:report` token. */
export interface ScanReportTarget {
  url: string;
  tokenEnv: string;
}

/**
 * A `scans.json`: which scans a runner runs and where it reports them. A
 * product's lists its public hosts (ZAP), its images (Trivy) and its canary;
 * the platform deploy's lists the VM (nmap), the hosts testssl checks, its own
 * images, and every product on the VM under `report`. Paths are relative to
 * the file.
 */
export interface ScanConfig {
  /** Where each result goes. Default: `SAF_OPS_URL`, with the token in `SAF_OPS_TOKEN`. */
  report?: ScanReportTarget[];
  /** ZAP baseline, per public host, each with its rules file (`zap-baseline.py -c`). */
  zap?: { host: string; rules?: string }[];
  /** testssl.sh, per HTTPS host. */
  testssl?: string[];
  /** nmap, per VM: the ports allowed to be open (`22`, `443`, `53/udp`). */
  nmap?: { host: string; target?: string; allowedPorts: (string | number)[] }[];
  /**
   * Trivy, per image: listed, or read from compose files (with `envFile` for
   * their variables). Images starting with a `strictPrefixes` entry are the
   * product's own and scanned strictly; `$VAR` in a prefix comes from the env
   * file or the environment. `ignoreFile` is a `.trivyignore` (one id per
   * line, `exp:YYYY-MM-DD` to lapse) applied to every image.
   */
  trivy?: { images?: string[]; composeFiles?: string[]; envFile?: string; strictPrefixes?: string[]; ignoreFile?: string };
  /**
   * The production canary: a Playwright suite, run with `npm run <script>`
   * (default `test:e2e:canary`) in `dir`, with `env` added (`DOMAIN`, say).
   */
  canary?: { dir: string; script?: string; target?: string; env?: Record<string, string> };
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const strings = (v: unknown, where: string): string[] => {
  if (v === undefined) return [];
  if (!Array.isArray(v) || v.some((s) => typeof s !== "string")) throw new Error(`${where} must be a list of strings`);
  return v as string[];
};

/** Reads and checks a `scans.json`, resolving its paths against `configPath`'s folder. */
export function parseScanConfig(text: string, configPath: string): ScanConfig {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch (e) {
    throw new Error(`${configPath} isn't JSON: ${e instanceof Error ? e.message : String(e)}`);
  }
  if (!isObject(raw)) throw new Error(`${configPath} must be an object`);
  const dir = path.dirname(configPath);
  const at = (p: string) => path.resolve(dir, p);
  const config: ScanConfig = {};
  const known = ["$schema", "$comment", "report", "zap", "testssl", "nmap", "trivy", "canary"];
  const unknown = Object.keys(raw).filter((k) => !known.includes(k));
  if (unknown.length) throw new Error(`${configPath}: unknown key ${unknown.join(", ")}`);

  if (raw.report !== undefined) {
    if (!Array.isArray(raw.report)) throw new Error("report must be a list of { url, tokenEnv }");
    config.report = raw.report.map((r, i) => {
      if (!isObject(r) || typeof r.url !== "string" || typeof r.tokenEnv !== "string") {
        throw new Error(`report[${i}] needs url and tokenEnv`);
      }
      return { url: r.url, tokenEnv: r.tokenEnv };
    });
  }
  if (raw.zap !== undefined) {
    if (!Array.isArray(raw.zap)) throw new Error("zap must be a list of { host, rules? }");
    config.zap = raw.zap.map((z, i) => {
      if (!isObject(z) || typeof z.host !== "string") throw new Error(`zap[${i}] needs a host`);
      if (z.rules !== undefined && typeof z.rules !== "string") throw new Error(`zap[${i}].rules must be a path`);
      return { host: z.host, ...(z.rules ? { rules: at(z.rules) } : {}) };
    });
  }
  if (raw.testssl !== undefined) config.testssl = strings(raw.testssl, "testssl");
  if (raw.nmap !== undefined) {
    if (!Array.isArray(raw.nmap)) throw new Error("nmap must be a list of { host, allowedPorts }");
    config.nmap = raw.nmap.map((n, i) => {
      if (!isObject(n) || typeof n.host !== "string" || !Array.isArray(n.allowedPorts)) {
        throw new Error(`nmap[${i}] needs host and allowedPorts`);
      }
      return {
        host: n.host,
        ...(typeof n.target === "string" ? { target: n.target } : {}),
        allowedPorts: n.allowedPorts.map(String),
      };
    });
  }
  if (raw.trivy !== undefined) {
    const t = raw.trivy;
    if (!isObject(t)) throw new Error("trivy must be an object");
    if (t.envFile !== undefined && typeof t.envFile !== "string") throw new Error("trivy.envFile must be a path");
    if (t.ignoreFile !== undefined && typeof t.ignoreFile !== "string") throw new Error("trivy.ignoreFile must be a path");
    config.trivy = {
      images: strings(t.images, "trivy.images"),
      composeFiles: strings(t.composeFiles, "trivy.composeFiles").map(at),
      ...(typeof t.envFile === "string" ? { envFile: at(t.envFile) } : {}),
      ...(typeof t.ignoreFile === "string" ? { ignoreFile: at(t.ignoreFile) } : {}),
      strictPrefixes: strings(t.strictPrefixes, "trivy.strictPrefixes"),
    };
  }
  if (raw.canary !== undefined) {
    const c = raw.canary;
    if (!isObject(c) || typeof c.dir !== "string") throw new Error("canary needs a dir");
    if (c.env !== undefined && (!isObject(c.env) || Object.values(c.env).some((v) => typeof v !== "string"))) {
      throw new Error("canary.env must map names to strings");
    }
    config.canary = {
      ...(c.env ? { env: c.env as Record<string, string> } : {}),
      dir: at(c.dir),
      ...(typeof c.script === "string" ? { script: c.script } : {}),
      ...(typeof c.target === "string" ? { target: c.target } : {}),
    };
  }
  return config;
}
