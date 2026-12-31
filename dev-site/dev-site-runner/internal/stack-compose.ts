import path from "node:path";
import { jobLabel, jobNames } from "./job-docker.ts";

/** The parts of `docker compose config --format json` that matter here. */
export interface ComposeConfig {
  services: Record<string, ComposeService>;
}

interface ComposeService {
  image?: string;
  command?: string[] | null;
  entrypoint?: string[] | null;
  environment?: Record<string, string | null>;
  working_dir?: string;
  hostname?: string;
  healthcheck?: object;
  depends_on?: Record<string, object>;
  ports?: { published?: string; target: number }[];
  volumes?: { type: string; source?: string; target: string }[];
}

/** Marks a stack's volumes, which hold its data. Not the job's own label: the clone's volume has that one. */
export const STACK_LABEL = "saf.job.stack";

/** Vite holds every app of a product at once. */
const SERVICE_MEMORY = "2560m";

/** What's published on the developer's machine, and where the product is there. */
export interface StackAddress {
  port: number;
  url: string;
  domain: string;
  /** Every host its apps and services may be on. One it doesn't have still answers, with nothing. */
  hosts: string[];
}

/** Kratos looks new passwords up in a list of leaked ones online. With no internet, that holds up signing up for most of a minute. */
const OFFLINE_KRATOS = { SELFSERVICE_METHODS_PASSWORD_CONFIG_HAVEIBEENPWNED_ENABLED: "false" };

/**
 * A repository's dev stack, from its main branch, made to run a job's code
 * where the agent is: on the job's network, which has no way out. `root` is
 * where main's files are.
 *
 * Only what's listed here is carried over from a service, so host folders,
 * published ports, privileges and the like aren't. Its settings come from
 * main's files, read-only. The repository itself is the job's clone, with
 * the dependencies already installed in it, so a service that installs them
 * is left out. Data in the clone's folders stays in the clone, where the
 * agent can read it; other data gets volumes of the job's own.
 */
export function stackCompose(config: ComposeConfig, id: string, root: string): { services: Record<string, unknown>; [key: string]: unknown } {
  const volumes: Record<string, object> = {};
  const ownVolume = (name: string) => {
    volumes[name] = { name: `saf-job-${id}-stack-${name}`, labels: { [STACK_LABEL]: id } };
    return name;
  };
  const kept = Object.entries(config.services).filter(([name, service]) => name !== "deps" && !isDevSite(service));
  const names = new Set(kept.map(([name]) => name));

  const services = kept.map(([name, service]) => {
    const all = service.volumes ?? [];
    const clone = all.find(({ type, source }) => type === "bind" && source === root)?.target;
    const mounts = all.flatMap(({ type, source = "", target }) => {
      if (target === clone) return [{ type: "volume", source: "work", target, volume: { subpath: "repo" } }];
      if (clone && (target.startsWith(`${clone}/`) || target.startsWith("/root/"))) return [];
      if (type === "volume") return [{ type, source: ownVolume(source || slug(target)), target }];
      if (type !== "bind") return [];
      const inside = path.relative(root, source);
      if (inside.startsWith("..") || path.isAbsolute(inside)) throw new Error(`${name} uses ${source}, which isn't in the repository.`);
      if (path.basename(source) === "data") return [{ type: "volume", source: ownVolume(slug(inside)), target }];
      return [{ type, source, target, read_only: true }];
    });
    const { image, command, entrypoint, environment, working_dir, hostname, healthcheck } = service;
    const depends_on = Object.fromEntries(Object.entries(service.depends_on ?? {}).filter(([other]) => names.has(other)));
    return [
      name,
      {
        image,
        command,
        entrypoint,
        environment: image?.startsWith("oryd/kratos:") ? { ...environment, ...OFFLINE_KRATOS } : environment,
        working_dir,
        hostname,
        healthcheck,
        depends_on,
        volumes: mounts,
        // The clone's files are this user's.
        ...(clone ? { user: "node" } : {}),
        networks: ["job"],
        labels: { [jobLabel]: id },
        pull_policy: "never",
        security_opt: ["no-new-privileges"],
        cap_drop: ["ALL"],
        // Caddy's program is marked as using this one, and doesn't start without it.
        cap_add: ["NET_BIND_SERVICE"],
        mem_limit: SERVICE_MEMORY,
        oom_score_adj: 500,
        pids_limit: 1024,
      },
    ];
  });

  return {
    name: stackProject(id),
    services: Object.fromEntries(services),
    networks: { job: { name: jobNames(id).network, external: true } },
    volumes: { ...volumes, work: { name: jobNames(id).volume, external: true } },
  };
}

interface Mount {
  type: string;
  source?: string;
  target: string;
}

/**
 * Where a stack mounts something inside a folder it also mounts, as paths in
 * that folder's source: each has to be there before the containers start.
 * `source` is the file or folder that goes there, unless it's a volume.
 */
export function mountPoints(compose: { services: Record<string, unknown> }): { at: string; source?: string }[] {
  return Object.values(compose.services).flatMap((service) => {
    const mounts = (service as { volumes?: Mount[] }).volumes ?? [];
    return mounts.flatMap(({ type, source, target }) => {
      // The innermost folder it's in is the one that needs the mount point.
      const [outer] = mounts
        .filter((other) => path.posix.normalize(`${target}/`).startsWith(path.posix.normalize(`${other.target}/`)) && path.posix.relative(other.target, target))
        .sort((a, b) => b.target.length - a.target.length);
      if (outer?.type !== "bind" || !outer.source) return [];
      return [{ at: path.join(outer.source, path.posix.relative(outer.target, target)), ...(type === "bind" ? { source } : {}) }];
    });
  });
}

/** The compose project a job's stack runs as. */
export const stackProject = (id: string) => `saf-job-${id}-stack`;

/** Where a stack answers: its web server's published port, and the domain its services are told they're on. */
export function stackAddress(config: ComposeConfig): StackAddress {
  const web = config.services.caddy?.ports?.find(({ target, published }) => target === 80 && published);
  if (!web) throw new Error("Its dev stack has no `caddy` service with a port published for 80.");
  const settings = Object.values(config.services).map(({ environment }) => environment ?? {});
  const domain = settings.map(({ DOMAIN }) => DOMAIN).find((value) => value && /^[a-z0-9.-]+\.localhost$/.test(value));
  if (!domain) throw new Error("None of its dev stack's services has a DOMAIN ending in .localhost.");
  const port = Number(web.published);
  const named = settings.filter(({ DOMAIN }) => DOMAIN === domain).flatMap(({ CLIENT_SUBDOMAINS, SERVICE_SUBDOMAINS }) => `${CLIENT_SUBDOMAINS ?? ""},${SERVICE_SUBDOMAINS ?? ""}`.split(","));
  const subdomains = new Set([...named.map((name) => name.trim()).filter(Boolean), "api", "kratos"]);
  const hosts = [domain, ...[...subdomains].map((name) => `${name}.${domain}`)];
  return { port, domain, hosts, url: `http://${domain}${port === 80 ? "" : `:${port}`}` };
}

/** The dev site runs agents and holds sign-ins, so it's no part of what an agent gets. */
const isDevSite = ({ image }: ComposeService) => /(^|[/-])dev-site:/.test(image ?? "");
const slug = (text: string) => text.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase();

/** The `.localhost` names a Caddyfile has sites for, with a `{$SETTING}` in one taken to be the stack's domain. */
export function siteNames(caddyfile: string, domain: string): string[] {
  const text = caddyfile.replace(/\{\$[A-Z_]+(:[^}]*)?\}/g, domain);
  return [...new Set([...text.matchAll(/http:\/\/([a-z0-9.-]+\.localhost)\b/g)].map(([, name]) => name!))];
}
