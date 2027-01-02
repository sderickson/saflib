import type { Deployment } from "@saflib/dev-site-spec";
import type { RunnerClient } from "@saflib/dev-site-runner/lib/runner-client";

type RunnerDeployment = Awaited<ReturnType<RunnerClient["deploy"]>>["deployment"];

/** The runner's deployment, naming its repository as reviews do. */
export const toDeployment = ({ target, branch, status, comparison, plan, log, ended_at }: RunnerDeployment): Deployment => ({ repo: `@${target}`, branch, status, comparison, plan, log, ended_at });
