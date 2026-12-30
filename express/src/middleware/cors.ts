import cors from "cors";
import { Router } from "express";
import { publicHost, typedEnv } from "@saflib/env";

// TODO: See about moving CORS handling to Caddy.

/** The origins of the deployment's own clients, which may call its API. */
export function clientOrigins(): string[] {
  const subdomains = typedEnv.CLIENT_SUBDOMAINS?.split(",") ?? [];
  return subdomains.map(
    (subdomain) => `${typedEnv.PROTOCOL}://${subdomain === "" ? "" : subdomain + "."}${publicHost()}`,
  );
}

const whitelist = new Set(clientOrigins());

const corsMiddleware = cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (whitelist.has(origin)) return callback(null, true);
    callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
  maxAge: 600,
});

export const corsRouter = Router();
corsRouter.options(/.*/, corsMiddleware);
corsRouter.use(corsMiddleware);

// Interestingly, *NOT* having this line causes the tests to fail when fake timers are used.
// I don't know why. The router just fails to call "next" it seems.
corsRouter.get("/_dne", (_req, res) => {
  res.send("OK");
});
