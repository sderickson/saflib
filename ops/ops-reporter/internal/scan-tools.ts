import path from "node:path";
import type { ScanConfig } from "./scan-config.ts";

/** The tools' images, pinned so a scan is repeatable (and a vanished `latest` can't break it). */
export const SCAN_IMAGES = {
  zap: "zaproxy/zap-stable:2.17.1",
  testssl: "ghcr.io/testssl/testssl.sh:3.2",
  trivy: "aquasec/trivy:0.70.0",
  nmap: "instrumentisto/nmap:7.98",
} as const;

/** Runs a command and returns how it went; never throws on a non-zero exit. */
export type Exec = (
  command: string,
  args: string[],
  options?: { cwd?: string; env?: Record<string, string> },
) => Promise<{ code: number; stdout: string; stderr: string }>;

/** What scanning needs from its surroundings. */
export interface ScanToolDeps {
  exec: Exec;
  /** Removes a file if it's there (testssl won't overwrite its output). */
  remove: (file: string) => Promise<void>;
  exists: (file: string) => Promise<boolean>;
  copyFile: (from: string, to: string) => Promise<void>;
  readFile: (file: string) => Promise<string>;
  env: Record<string, string | undefined>;
}

/** One scan to run: what it is, and how to get the tool's output. */
export interface ScanJob {
  kind: "zap" | "testssl" | "nmap" | "trivy" | "canary";
  target: string;
  /** Runs the tool; resolves to its output file and what the parser needs. */
  run: () => Promise<ScanOutput>;
}

/** A finished tool run, ready for `report-scan`'s parser. */
export interface ScanOutput {
  file: string;
  strict?: boolean;
  allowedPorts?: string;
  zapRules?: string;
  imageDigest?: string;
  /** For image scans, the image as scanned, with its tag. */
  image?: string;
}

/**
 * The image without its tag or digest (`prom/prometheus:v3.16.0` →
 * `prom/prometheus`), so a version bump reports into the same scan. A
 * registry port (`host:5000/app`) stays.
 */
export function imageName(image: string): string {
  const name = image.split("@")[0]!;
  const colon = name.lastIndexOf(":");
  return colon > name.lastIndexOf("/") ? name.slice(0, colon) : name;
}

const slug = (s: string) => s.replace(/^https?:\/\//, "").replace(/[^a-zA-Z0-9.-]+/g, "_").slice(0, 80);
const tail = (s: string) => s.trim().split("\n").slice(-5).join("\n");

async function mustExist(deps: ScanToolDeps, file: string, what: string, result: { code: number; stdout: string; stderr: string }) {
  if (await deps.exists(file)) return;
  const said = tail(result.stderr || result.stdout);
  throw new Error(`${what} wrote no report (exit ${result.code})${said ? `: ${said}` : ""}`);
}

/** `KEY=value` lines of an env file (comments and blanks skipped). */
export function parseEnvFile(text: string): Record<string, string> {
  const env: Record<string, string> = {};
  for (const line of text.split("\n")) {
    const m = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/.exec(line);
    if (m) env[m[1]!] = m[2]!.replace(/^(['"])(.*)\1$/, "$2");
  }
  return env;
}

const expand = (s: string, env: Record<string, string | undefined>) =>
  s.replace(/\$\{?([A-Za-z_][A-Za-z0-9_]*)\}?/g, (_, name: string) => env[name] ?? "");

/** The images Trivy should scan, from the list and the compose files, each marked strict or not. */
export async function resolveTrivyImages(
  trivy: NonNullable<ScanConfig["trivy"]>,
  deps: ScanToolDeps,
): Promise<{ image: string; strict: boolean }[]> {
  const fileEnv = trivy.envFile ? parseEnvFile(await deps.readFile(trivy.envFile)) : {};
  const env = { ...fileEnv, ...deps.env };
  const images = new Set(trivy.images ?? []);
  for (const file of trivy.composeFiles ?? []) {
    const args = [
      "compose",
      ...(trivy.envFile ? ["--env-file", trivy.envFile] : []),
      "-f",
      file,
      "config",
      "--images",
      "--no-env-resolution",
    ];
    const r = await deps.exec("docker", args, { cwd: path.dirname(file) });
    if (r.code !== 0) throw new Error(`docker compose couldn't read ${file}: ${tail(r.stderr)}`);
    for (const line of r.stdout.split("\n")) if (line.trim()) images.add(line.trim());
  }
  const prefixes = (trivy.strictPrefixes ?? []).map((p) => expand(p, env)).filter((p) => p.length > 0);
  return [...images].sort().map((image) => ({ image, strict: prefixes.some((p) => image.startsWith(p)) }));
}

/**
 * The scans a config lists, in a stable order (Trivy's image list is read
 * from compose first). `only` limits them to some kinds.
 */
export async function planScans(
  config: ScanConfig,
  outDir: string,
  deps: ScanToolDeps,
  only?: ScanJob["kind"][],
): Promise<ScanJob[]> {
  const want = (k: ScanJob["kind"]) => !only || only.includes(k);
  const docker = (args: string[]) => deps.exec("docker", ["run", "--rm", ...args]);
  const jobs: ScanJob[] = [];

  if (want("zap")) {
    for (const z of config.zap ?? []) {
      jobs.push({
        kind: "zap",
        target: z.host,
        run: async () => {
          const name = `zap-${slug(z.host)}.json`;
          const file = path.join(outDir, name);
          await deps.remove(file);
          // ZAP reads its rules from its work dir.
          const rulesName = `zap-rules-${slug(z.host)}.tsv`;
          if (z.rules) await deps.copyFile(z.rules, path.join(outDir, rulesName));
          const r = await docker([
            "-v", `${outDir}:/zap/wrk:rw`,
            SCAN_IMAGES.zap,
            "zap-baseline.py", "-t", `https://${z.host}/`, "-J", name, "-I",
            ...(z.rules ? ["-c", rulesName] : []),
          ]);
          // 0 pass, 1 fail, 2 warn; 3 means ZAP itself failed.
          if (r.code === 3) throw new Error(`ZAP failed: ${tail(r.stderr || r.stdout)}`);
          await mustExist(deps, file, "ZAP", r);
          return { file, ...(z.rules ? { zapRules: path.join(outDir, rulesName) } : {}) };
        },
      });
    }
  }
  if (want("testssl")) {
    for (const host of config.testssl ?? []) {
      jobs.push({
        kind: "testssl",
        target: host,
        run: async () => {
          const name = `testssl-${slug(host)}.json`;
          const file = path.join(outDir, name);
          await deps.remove(file);
          // Its exit code counts findings; the report says what they are.
          const r = await docker(["-v", `${outDir}:/out`, SCAN_IMAGES.testssl, "--warnings", "batch", "--quiet", "--jsonfile", `/out/${name}`, `https://${host}`]);
          await mustExist(deps, file, "testssl.sh", r);
          return { file };
        },
      });
    }
  }
  if (want("nmap")) {
    for (const n of config.nmap ?? []) {
      jobs.push({
        kind: "nmap",
        target: n.target ?? n.host,
        run: async () => {
          const name = `nmap-${slug(n.host)}.xml`;
          const file = path.join(outDir, name);
          const r = await docker(["-v", `${outDir}:/out`, SCAN_IMAGES.nmap, "-Pn", "-sV", "--top-ports", "1000", "-oX", `/out/${name}`, n.host]);
          if (r.code !== 0) throw new Error(`nmap failed: ${tail(r.stderr)}`);
          return { file, allowedPorts: n.allowedPorts.join(",") };
        },
      });
    }
  }
  if (want("trivy") && config.trivy) {
    const ignoreFile = config.trivy.ignoreFile;
    // Trivy reads it from the mounted out dir.
    if (ignoreFile) await deps.copyFile(ignoreFile, path.join(outDir, "trivyignore"));
    const images = await resolveTrivyImages(config.trivy, deps);
    const names = images.map(({ image }) => imageName(image));
    for (const { image, strict } of images) {
      const repo = imageName(image);
      // Two tags of one image in use are two scans, so they keep their tags.
      const shared = names.filter((n) => n === repo).length > 1;
      jobs.push({
        kind: "trivy",
        target: (shared ? image : repo).slice(0, 200),
        run: async () => {
          // Pulling with the host's docker uses its registry login.
          const pull = await deps.exec("docker", ["pull", "-q", image]);
          if (pull.code !== 0) throw new Error(`couldn't pull ${image}: ${tail(pull.stderr)}`);
          const inspect = await deps.exec("docker", ["image", "inspect", "--format", "{{index .RepoDigests 0}}", image]);
          const digest = inspect.stdout.trim().split("@")[1];
          const name = `trivy-${slug(image)}.json`;
          const file = path.join(outDir, name);
          const r = await docker([
            "-v", "/var/run/docker.sock:/var/run/docker.sock",
            "-v", `${outDir}:/out`,
            "-v", "saf-trivy-cache:/root/.cache",
            SCAN_IMAGES.trivy,
            "image", "--image-src", "docker", "--scanners", "vuln,secret", "--format", "json", "--output", `/out/${name}`,
            ...(ignoreFile ? ["--ignorefile", "/out/trivyignore"] : []),
            image,
          ]);
          if (r.code !== 0) throw new Error(`Trivy failed: ${tail(r.stderr)}`);
          return { file, strict, image, ...(digest ? { imageDigest: digest } : {}) };
        },
      });
    }
  }
  if (want("canary") && config.canary) {
    const c = config.canary;
    jobs.push({
      kind: "canary",
      target: c.target ?? "production",
      run: async () => {
        const file = path.join(outDir, "canary.json");
        await deps.remove(file);
        // A failing test exits non-zero; the report says which.
        const r = await deps.exec("npm", ["run", c.script ?? "test:e2e:canary", "--", "--reporter=json"], {
          cwd: c.dir,
          env: { ...c.env, PLAYWRIGHT_JSON_OUTPUT_NAME: file },
        });
        await mustExist(deps, file, "The canary", r);
        return { file };
      },
    });
  }
  return jobs;
}
