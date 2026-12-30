import {
  createErrorMiddleware,
  createGlobalMiddleware,
} from "@saflib/express";
import express from "express";
import type { DbKey } from "@saflib/drizzle";
import path from "node:path";
import fs from "node:fs";
import { randomBytes } from "node:crypto";
import { devSiteDb } from "@saflib/dev-site-db/instances";
import { devSiteHttpStorage } from "./context.ts";
import type { RunnerClient } from "@saflib/dev-site-runner/lib/runner-client";
import type { JobTriggerMap } from "./annotate-spec-inventory-jobs.ts";

import { groupRouterMounts, type GroupRouterMount } from "./routers.ts";

/** A router the app mounts (see `routers.ts`). */
export type HttpRouterMount = GroupRouterMount;

/** Options for {@link createDevSiteHttpApp}: the repo to analyze, its database, and what to mount. */
export type CreateDevSiteHttpAppOptions = {
  devSiteDbKey?: DbKey;
  /** Absolute path to the git repo to analyze. Defaults to process.cwd(). */
  repo_root?: string;
  /** Path prefix within the repo (e.g. `products`). Defaults to "". */
  product_root?: string;
  /** Main branch ref. Defaults to `main`. */
  mainRef?: string;
  /** GitHub `owner/name` for UI source/commit links. */
  github_repo?: string;
  /** Run workflow steps in a clone at this path; see `DEV_SITE_WORKFLOW_WORKSPACE`. */
  workflow_workspace?: string;
  /** The folder with the product list and ops sessions from `saf-dev-site up`, for the ops table. */
  ops_dir?: string;
  /** The folder with each product's git directory, by product id, for reviewing their branches. */
  products_dir?: string;
  /** The agent job runner on the host, for the Jobs page. */
  runner?: RunnerClient;
  /**
   * Directory of built SPA assets (Vite `dist`). When set, Express serves them
   * and falls back to `index.html` for client-side routes. API routes live under
   * `/api/*` so they do not collide with SPA paths like `/checkout`.
   */
  staticDir?: string;
  /**
   * Slim route tests mount one or more production routers. When omitted, every
   * router in `routers.ts` is mounted (monolith / smoke).
   */
  mounts?: HttpRouterMount[];
  /**
   * Optional product job graph (e.g. `productTriggerMap`). Annotates Spec
   * inventory ops with enqueue edges for route cards.
   */
  jobTriggerMap?: JobTriggerMap;
};

export type DevSiteHttpAppLease = {
  app: express.Express;
  devSiteDbKey: DbKey;
};

function buildDevSiteRuntimeConfigScript(
  config: {
    github_repo?: string;
    githubRef?: string;
    repo_root?: string;
  },
  nonce: string,
): string | undefined {
  const payload: Record<string, string> = {};
  if (config.github_repo) {
    payload.github_repo = config.github_repo;
  }
  if (config.githubRef) {
    payload.githubRef = config.githubRef;
  }
  if (config.repo_root) {
    payload.repo_root = config.repo_root;
  }
  if (Object.keys(payload).length === 0) {
    return undefined;
  }
  return `<script nonce="${nonce}">window.__DEV_SITE_CONFIG__=${JSON.stringify(payload)}</script>`;
}

export function injectDevSiteRuntimeConfig(
  html: string,
  script: string,
): string {
  if (html.includes("</head>")) {
    return html.replace("</head>", `${script}</head>`);
  }
  return `${script}${html}`;
}

/**
 * Allows this one inline `<script nonce="...">` past helmet's default
 * `script-src 'self'` CSP (which otherwise blocks any inline script,
 * causing `window.__DEV_SITE_CONFIG__` to silently never be set) — amends
 * whatever CSP header `createGlobalMiddleware`'s `helmet()` already put on
 * this response, rather than replacing it, so its other directives
 * (style-src, img-src, etc.) stay exactly as configured there.
 */
function allowNonceInResponseCsp(res: express.Response, nonce: string): void {
  const current = res.getHeader("Content-Security-Policy");
  if (typeof current !== "string") return;
  const withNonce = /script-src(?!-)([^;]*)/.test(current)
    ? current.replace(/script-src(?!-)([^;]*)/, (match) => `${match} 'nonce-${nonce}'`)
    : `${current}; script-src 'self' 'nonce-${nonce}'`;
  res.setHeader("Content-Security-Policy", withNonce);
}

/**
 * Drops helmet's HTTPS-only headers: the dev site is only ever served over
 * plain HTTP, so they only bite when it's opened from another machine
 * (`http://<lan-ip>:3098`; browsers exempt localhost). There,
 * `upgrade-insecure-requests` sends every asset request to `https://` (which
 * fails), and COOP, HSTS and Origin-Agent-Cluster are ignored with console
 * errors.
 */
const servedOverPlainHttp: express.Handler = (_req, res, next) => {
  for (const header of ["Strict-Transport-Security", "Cross-Origin-Opener-Policy", "Origin-Agent-Cluster"]) {
    res.removeHeader(header);
  }
  const csp = res.getHeader("Content-Security-Policy");
  if (typeof csp === "string") {
    res.setHeader(
      "Content-Security-Policy",
      csp
        .split(";")
        .filter((d) => d.trim() !== "upgrade-insecure-requests")
        .join(";"),
    );
  }
  next();
};

/**
 * Creates the HTTP server for the dev-site service.
 *
 * Route handler tests should mount a **group router** via {@link acquireRouterSlimRouteTest}
 * in `test/slim-route-test.ts`, not this factory with the default mount list.
 */
export function createDevSiteHttpApp(
  options: CreateDevSiteHttpAppOptions = {},
): DevSiteHttpAppLease {
  let dbKey = options.devSiteDbKey;
  if (!dbKey) {
    dbKey = devSiteDb.connect();
  }

  const repo_root = options.repo_root ?? process.cwd();
  const product_root = options.product_root ?? "";
  const mainRef = options.mainRef ?? "main";
  const github_repo = options.github_repo;
  const workflow_workspace = options.workflow_workspace;
  const ops_dir = options.ops_dir;
  const products_dir = options.products_dir;
  const runner = options.runner;
  const dbPath = devSiteDb.getDbPath(dbKey!);
  const jobTriggerMap = options.jobTriggerMap;

  const app = express();
  app.use(
    createGlobalMiddleware({
      disableCors: true,
    }),
  );
  app.use(servedOverPlainHttp);
  app.set("trust proxy", 1);

  app.use((_req, _res, next) => {
    devSiteHttpStorage.run(
      {
        dbKey: dbKey!,
        repo_root,
        product_root,
        mainRef,
        github_repo,
        workflow_workspace,
        ops_dir,
        products_dir,
        runner,
        dbPath,
        jobTriggerMap,
      },
      () => next(),
    );
  });

  const mounts = options.mounts ?? groupRouterMounts();
  for (const mount of mounts) {
    app.use(mount.createRouter());
  }

  if (options.staticDir) {
    const staticRoot = path.resolve(options.staticDir);
    const indexHtml = path.join(staticRoot, "index.html");

    const sendSpaIndex = (_req: express.Request, res: express.Response) => {
      let html = fs.readFileSync(indexHtml, "utf8");
      if (!html.includes("__DEV_SITE_CONFIG__")) {
        // Fresh per response — a CSP nonce reused across responses defeats
        // its own purpose (an attacker who gets one inline script injected
        // could reuse the same nonce for their own).
        const nonce = randomBytes(16).toString("base64");
        const runtimeConfigScript = buildDevSiteRuntimeConfigScript(
          { github_repo, repo_root },
          nonce,
        );
        if (runtimeConfigScript) {
          html = injectDevSiteRuntimeConfig(html, runtimeConfigScript);
          allowNonceInResponseCsp(res, nonce);
        }
      }
      res.type("html").send(html);
    };

    app.use(express.static(staticRoot, { index: false }));
    app.get(/.*/, (req, res, next) => {
      if (req.method !== "GET" && req.method !== "HEAD") {
        next();
        return;
      }
      if (req.path.startsWith("/api/")) {
        next();
        return;
      }
      if (!fs.existsSync(indexHtml)) {
        next();
        return;
      }
      sendSpaIndex(req, res);
    });
  } else {
    // Live-dev: API has no SPA. Soft-hint browsers that still hit :3099.
    app.use((req, res, next) => {
      if (req.method !== "GET" && req.method !== "HEAD") {
        next();
        return;
      }
      if (req.path.startsWith("/api")) {
        next();
        return;
      }
      const accept = req.headers.accept ?? "";
      if (!accept.includes("text/html")) {
        next();
        return;
      }
      const ui = `http://localhost:5199${req.path === "/" ? "/" : req.path}`;
      res.status(404).type("html").send(`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>dev-site API</title></head>
<body style="font-family:system-ui;line-height:1.4;padding:2rem;max-width:36rem">
  <h1>API only on this port</h1>
  <p>Live-dev serves the UI from Vite (HMR), not Express.</p>
  <p>Open <a href="${ui}">${ui}</a></p>
  <p>API routes are under <code>/api/*</code> (e.g. <code>/api/checkout</code>).</p>
</body></html>`);
    });
  }

  app.use(createErrorMiddleware());

  return {
    app,
    devSiteDbKey: dbKey,
  };
}
