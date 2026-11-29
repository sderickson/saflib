import { clip, toParsedScan, type ParsedScan, type ScanFinding } from "./findings.ts";

/** Options for `parseNmap`. */
export interface ParseNmapOptions {
  /**
   * Ports allowed to be open, as `22` (TCP) or `53/udp`. Any other open port
   * fails the scan.
   */
  allowedPorts: string[];
}

function attr(tag: string, name: string): string | undefined {
  return new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1];
}

function normalizePort(spec: string): string {
  const trimmed = spec.trim().toLowerCase();
  return trimmed.includes("/") ? trimmed : `${trimmed}/tcp`;
}

/**
 * Parses `nmap -oX` output into findings and a status. Each open port is a
 * finding: `info` when allowed, `high` (and the scan fails) when not. A host
 * that wasn't up warns, since nothing about it was seen.
 */
export function parseNmap(xml: string, options: ParseNmapOptions): ParsedScan {
  if (!/<nmaprun[\s>]/.test(xml)) throw new Error("Not nmap XML output (expected <nmaprun>)");
  const allowed = new Set(options.allowedPorts.filter((p) => p.trim()).map(normalizePort));
  const findings: ScanFinding[] = [];
  let hostsDown = 0;
  let unexpected = 0;

  for (const [, host] of xml.matchAll(/<host[\s>]([\s\S]*?)<\/host>/g)) {
    const address = attr(/<address\b[^>]*>/.exec(host!)?.[0] ?? "", "addr") ?? "unknown";
    const name = attr(/<hostname\b[^>]*>/.exec(host!)?.[0] ?? "", "name");
    const label = name ? `${name} (${address})` : address;
    const state = attr(/<status\b[^>]*>/.exec(host!)?.[0] ?? "", "state");
    if (state !== "up") {
      hostsDown++;
      findings.push({ severity: "medium", title: clip(`${label} didn't respond`, 300), rule: "host-down", location: clip(label, 500) });
      continue;
    }
    for (const [, portAttrs, body] of host!.matchAll(/<port\b([^>]*)>([\s\S]*?)<\/port>/g)) {
      if (attr(/<state\b[^>]*>/.exec(body!)?.[0] ?? "", "state") !== "open") continue;
      const port = `${attr(portAttrs!, "portid")}/${attr(portAttrs!, "protocol") ?? "tcp"}`;
      const service = attr(/<service\b[^>]*>/.exec(body!)?.[0] ?? "", "name");
      const ok = allowed.has(port);
      if (!ok) unexpected++;
      findings.push({
        severity: ok ? "info" : "high",
        title: clip(`${ok ? "Open" : "Unexpected open"} port ${port}${service ? ` (${service})` : ""}`, 300),
        rule: ok ? "open-port" : "unexpected-open-port",
        location: clip(`${label}:${port}`, 500),
      });
    }
  }

  const status = unexpected > 0 ? "fail" : hostsDown > 0 ? "warn" : "pass";
  return toParsedScan(status, findings);
}
