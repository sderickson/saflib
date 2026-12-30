import { createGateway } from "./gateway.ts";

/** The gateway container's entry point; configured by the job that starts it (see job-docker.ts). */
createGateway({
  allowHosts: (process.env.GATEWAY_ALLOW_HOSTS ?? "").split(",").filter(Boolean),
  opsSessionFile: process.env.GATEWAY_OPS_SESSION || null,
}).listen(8080);
