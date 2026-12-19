import { execFileSync } from "node:child_process";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const scripts = path.resolve(import.meta.dirname, "../remote-scripts");

/** Runs up.sh with a fake `docker`, for a deploy with only a main stack. */
describe("up.sh without blue-green", () => {
  let root: string;

  beforeEach(() => {
    root = mkdtempSync(path.join(tmpdir(), "saf-up-"));
    mkdirSync(path.join(root, "bin"));
    mkdirSync(path.join(root, "my-deploy"));
    writeFileSync(
      path.join(root, "my-deploy/docker-compose.prod.yaml"),
      "services: {}\n",
    );
  });
  afterEach(() => rmSync(root, { recursive: true, force: true }));

  const bin = (name: string, body: string) => {
    writeFileSync(path.join(root, "bin", name), `#!/bin/bash\n${body}\n`);
    chmodSync(path.join(root, "bin", name), 0o755);
  };

  function up(tokenReadyAfter: number) {
    bin("sleep", ":");
    bin(
      "docker",
      `cd '${root}'; echo "$*" >> calls
case "$*" in
  *"config --services") echo http ;;
  "compose -f docker-compose.prod.yaml ps -q") echo app1; echo mongo1 ;;
  "inspect -f"*" app1") echo /data/ops-tokens ;;
  "volume ls"*) echo "stack_alerts-token alerts" ;;
  "exec app1 cat /data/ops-tokens/alerts-token")
    n=$(cat tries 2>/dev/null || echo 0); echo $((n + 1)) > tries
    [ "$n" -ge ${tokenReadyAfter} ] && echo safops_secret || exit 1 ;;
  run*) cat > handed; echo "$*" > run-args ;;
  "ps -q --filter label=saf.ops-ingest-tokens.reload=alerts") echo alertmanager1 ;;
esac`,
    );
    const script = [
      'docker_cmd() { docker "$@"; }',
      "set -e",
      readFileSync(path.join(scripts, "sites.sh"), "utf8"),
      readFileSync(path.join(scripts, "up.sh"), "utf8"),
    ].join("\n");
    return execFileSync("bash", ["-c", `exec bash -s 2>&1`], {
      input: script,
      encoding: "utf8",
      env: {
        PATH: `${path.join(root, "bin")}:${process.env.PATH}`,
        HOME: root,
        REMOTE_ASSETS_FOLDER_PATH: path.join(root, "my-deploy"),
      },
    });
  }

  it("hands the main stack's token to the platform, waiting for the app to write it", () => {
    const output = up(20);
    expect(output).toContain("Handed the platform this deploy's alerts token");
    expect(readFileSync(path.join(root, "handed"), "utf8")).toBe("safops_secret");
    expect(readFileSync(path.join(root, "run-args"), "utf8")).toContain(
      "stack_alerts-token:/t",
    );
    expect(readFileSync(path.join(root, "calls"), "utf8")).toContain(
      "kill -s HUP alertmanager1",
    );
    expect(output).not.toContain("safops_secret");
  });

  it("finishes the deploy when the token never appears", () => {
    const output = up(1000);
    expect(output).toContain("Couldn't hand the platform");
    expect(existsSync(path.join(root, "handed"))).toBe(false);
  });
});
