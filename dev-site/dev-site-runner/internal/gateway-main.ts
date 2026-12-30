import { createGateway } from "./gateway.ts";

/** The gateway container's entry point; configured by the job that starts it (see job-docker.ts). */
const listed = (value = "") => value.split(",").filter(Boolean);

createGateway({
  allowHosts: listed(process.env.GATEWAY_ALLOW_HOSTS),
  opsSessionFiles: Object.fromEntries(listed(process.env.GATEWAY_OPS_PRODUCTS).map((id) => [id, `/ops/${id}.json`])),
}).listen(8080);
