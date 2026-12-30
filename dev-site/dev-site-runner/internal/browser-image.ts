import { execFile, spawn } from "node:child_process";
import { promisify } from "node:util";
import { JOB_IMAGE } from "./job-docker.ts";
import { newestMain } from "./saflib-version.ts";

const exec = promisify(execFile);

/**
 * An agent's image with the Chromium that a repository's Playwright expects,
 * made the first time a version is needed, which downloads it. Null when the
 * repository doesn't use Playwright.
 */
export async function browserImage(repo: string): Promise<string | null> {
  const lock = await exec("git", ["show", `${await newestMain(repo)}:package-lock.json`], { cwd: repo, maxBuffer: 64 * 1024 * 1024 }).catch(() => null);
  const version = lock && playwrightVersion(lock.stdout);
  if (!version) return null;
  const image = `saf-job-browser:${version}`;
  const made = await exec("docker", ["image", "inspect", image]).then(() => true, () => false);
  if (!made) await build(image, browserDockerfile(version));
  return image;
}

/** The Playwright a lockfile has; null when it has none. */
export function playwrightVersion(lockfile: string): string | null {
  const version = JSON.parse(lockfile).packages?.["node_modules/playwright-core"]?.version;
  return typeof version === "string" && /^\d+\.\d+\.\d+[\w.-]*$/.test(version) ? version : null;
}

/** Where the agent's Playwright looks for its browser. */
const BROWSERS = "/ms-playwright";

export const browserDockerfile = (version: string) => `FROM ${JOB_IMAGE}
ENV PLAYWRIGHT_BROWSERS_PATH=${BROWSERS}
RUN npx --yes playwright@${version} install --with-deps --only-shell chromium && chmod -R a+rX ${BROWSERS} && rm -rf /var/lib/apt/lists/* /root/.npm
`;

/** Builds from a Dockerfile alone, with no files. */
function build(image: string, dockerfile: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn("docker", ["build", "--quiet", "-t", image, "-"], { stdio: ["pipe", "ignore", "pipe"] });
    let errors = "";
    child.stderr.setEncoding("utf8").on("data", (chunk) => (errors += chunk));
    child.on("error", reject);
    child.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`Couldn't make the image with a browser: ${errors.slice(-1000)}`))));
    child.stdin.end(dockerfile);
  });
}
