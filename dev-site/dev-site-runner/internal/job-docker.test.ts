import { describe, expect, it } from "vitest";
import { agentArgs, gatewayArgs, setupArgs, turnArgs, type JobSpec } from "./job-docker.ts";

const spec: JobSpec = { id: "j1", repo: "/src/shop", branch: "fixes", base: "abc123", products: ["shop", "blog"] };
const mounts = (args: string[]) => args.filter((_, i) => args[i - 1] === "-v");

describe("a job's containers", () => {
  it("gives the agent its volume and nothing of the host's", () => {
    const args = agentArgs(spec);
    expect(mounts(args)).toEqual(["saf-job-j1:/work"]);
    expect(args.join(" ")).toContain("--network saf-job-j1 ");
    expect(args.join(" ")).toContain("--user node");
    expect(args.join(" ")).toContain("--cap-drop ALL");
  });

  it("gives the gateway its repository's products' sessions", () => {
    expect(gatewayArgs(spec, "/lib", "/cache/ops")).toContain("GATEWAY_OPS_PRODUCTS=shop,blog");
    expect(gatewayArgs({ ...spec, products: [] }, "/lib", "/cache/ops").join(" ")).not.toContain("/cache/ops");
  });

  it("reads the checkout read-only to clone it, and its git data when that's elsewhere", () => {
    expect(mounts(setupArgs(spec, "/src/shop/.git", "/s.sh"))).toEqual(["/src/shop:/src/shop:ro", "saf-job-j1:/work", "/s.sh:/setup.sh:ro"]);
    expect(mounts(setupArgs(spec, "/src/main/.git/worktrees/shop", "/s.sh"))).toContain("/src/main/.git/worktrees/shop:/src/main/.git/worktrees/shop:ro");
  });

  it("gives a triage job the other repositories to read, and its own instructions", () => {
    const reads = [{ id: "blog", repo: "/src/blog", gitDir: "/src/blog/.git", commit: "def456" }];
    const args = setupArgs({ ...spec, reads }, "/src/shop/.git", "/s.sh");
    expect(mounts(args)).toContain("/src/blog:/src/blog:ro");
    expect(args).toContain("JOB_READS=blog def456 /src/blog");
    const instructions = (triage: boolean) => turnArgs("j1", { triage }).join(" ");
    expect(instructions(true)).toContain("propose the work");
    expect(instructions(true)).not.toContain("review notes");
    expect(instructions(false)).toContain("review notes");
  });

  it("names the token without giving it, and resumes a conversation", () => {
    const args = turnArgs("j1", { sessionId: "s1" });
    expect(args[args.indexOf("-e") + 1]).toBe("CLAUDE_CODE_OAUTH_TOKEN");
    expect(args.slice(-2)).toEqual(["--resume", "s1"]);
  });

  it("leaves NODE_ENV unset for the agent, as it is on a developer's machine", () => {
    expect(turnArgs("j1").join(" ")).toContain(" env -u NODE_ENV claude ");
    expect(agentArgs(spec).join(" ")).not.toContain("NODE_ENV");
  });
});
