/**
 * Who can reach the dev site. It runs agents, builds and git in the
 * developer's checkout, so it answers in full only on its main listener,
 * which Docker publishes on the host's loopback (`127.0.0.1:3098:3099`).
 * A second, optional listener is for showing it to someone on the same
 * network: published on every interface, but read-only (GET and HEAD), and
 * refusing everything until sharing is switched on from the main listener.
 * The switch isn't saved: every start is unshared.
 *
 * The products' ops data (`/api/ops/`) isn't served there even then: it comes
 * from production, using the developer's own access. Nor are agent jobs
 * (`/api/agent-jobs`), whose conversations can quote it, landings or deploys.
 *
 * The listener, not the caller's address, decides: behind Docker Desktop's
 * port forwarding every request comes from the same gateway address.
 */
import express from "express";

/** What `GET /api/sharing` returns. */
export interface SharingState {
  /** Whether the shared listener answers. */
  on: boolean;
  /** True on the shared listener: write actions are refused here. */
  read_only: boolean;
  /** The host port the shared listener is published on, when there is one. */
  host_port: number | null;
}

export interface Sharing {
  /** The app for the main (loopback) listener: everything, plus the switch. */
  main: express.Express;
  /** The app for the shared listener: reads only, while sharing is on. */
  shared: express.Express;
  isOn(): boolean;
}

/** The names a browser only ever resolves to its own machine (`dev.docker.localhost` is one). */
const LOCAL_NAME = /^(localhost|.+\.localhost|127\.0\.0\.1|\[::1\])$/i;

const READ_METHODS = new Set(["GET", "HEAD"]);

/**
 * Whether a browser sent this for a page of another site. Browsers say so
 * themselves and pages can't change it; the command line sends neither header.
 */
function fromAnotherPage(req: express.Request): boolean {
  const site = req.get("sec-fetch-site");
  if (site) return site !== "same-origin" && site !== "none";
  const origin = req.get("origin");
  return origin !== undefined && (!URL.canParse(origin) || new URL(origin).host !== req.get("host"));
}

/**
 * Wraps the dev site's app for its two listeners. `GET /api/sharing` says
 * how things stand on either; `PUT /api/sharing` (`{"on": true}`) flips the
 * switch, only on the main listener, and only from a script (a JSON body
 * and `X-Requested-With`, which a cross-site form can't send), so another
 * page open in the developer's browser can't turn it on.
 */
export function createSharing(app: express.Express, options: { hostPort?: number | null } = {}): Sharing {
  let on = false;
  const hostPort = options.hostPort ?? null;
  const state = (readOnly: boolean): SharingState => ({ on, read_only: readOnly, host_port: hostPort });

  const main = express();
  // Another website can point its own name at 127.0.0.1, which makes the dev
  // site part of that site as far as the browser knows. It can't change the
  // name it asks for, though.
  main.use((req, res, next) => {
    if (LOCAL_NAME.test(req.hostname ?? "")) return next();
    res.status(403).json({ message: "The dev site only answers to localhost." });
  });
  // Another page open in the same browser can still send requests here, even
  // though it can't read the answers. It may be a product an agent is working
  // on, so nothing that changes something is taken from one.
  main.use((req, res, next) => {
    if (READ_METHODS.has(req.method) || req.method === "OPTIONS" || !fromAnotherPage(req)) return next();
    res.status(403).json({ message: "The dev site only takes changes from its own pages." });
  });
  main.get("/api/sharing", (_req, res) => {
    res.json(state(false));
  });
  main.put("/api/sharing", express.json(), (req, res) => {
    const body = req.body as { on?: unknown } | undefined;
    if (req.get("x-requested-with") !== "XMLHttpRequest" || typeof body?.on !== "boolean") {
      res.status(400).json({ message: 'Send {"on": true|false} as JSON with X-Requested-With: XMLHttpRequest.' });
      return;
    }
    on = body.on;
    res.json(state(false));
  });
  main.use(app);

  const shared = express();
  shared.use((req, res, next) => {
    if (!on) {
      res
        .status(403)
        .type("text/plain")
        .send("This dev site isn't shared right now. Its owner can turn sharing on in its settings, on their own machine.\n");
      return;
    }
    if (req.path === "/api/sharing" && READ_METHODS.has(req.method)) {
      res.json(state(true));
      return;
    }
    if (!READ_METHODS.has(req.method)) {
      res.status(403).json({ message: "Read-only: this is the dev site's shared view. Make changes on the owner's machine." });
      return;
    }
    // Express matches paths without regard to case, so this must too.
    if (/^\/api\/(ops|agent-jobs|landed-branches|landings|deployments|review\/landed)(\/|$)/i.test(req.path)) {
      res.status(403).json({ message: "Production ops data, agent jobs and past reviews aren't shared. They're only served on the owner's machine." });
      return;
    }
    next();
  });
  shared.use(app);

  return { main, shared, isOn: () => on };
}
