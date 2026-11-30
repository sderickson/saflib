import { clip, toParsedScan, type ParsedScan, type ScanFinding, type ScanSeverity } from "./findings.ts";

interface ZapAlert {
  pluginid?: string;
  alert?: string;
  name?: string;
  riskcode?: string;
  desc?: string;
  count?: string;
  instances?: { uri?: string; method?: string }[];
}

interface ZapReport {
  site?: { "@name"?: string; alerts?: ZapAlert[] }[];
}

/** What a rules-file line does with a ZAP rule id, as ZAP's `-c` file spells it. */
export type ZapRuleAction = "IGNORE" | "INFO" | "WARN" | "FAIL";

const RISK: Record<string, ScanSeverity> = { "3": "high", "2": "medium", "1": "low", "0": "info" };

/**
 * Reads a ZAP rules file (`<rule id>\t<IGNORE|INFO|WARN|FAIL>\t(<why>)` per
 * line, as `zap-baseline.py -c` takes it). Comments and `OUTOFSCOPE` lines are
 * skipped.
 */
export function parseZapRules(tsv: string): Map<string, ZapRuleAction> {
  const rules = new Map<string, ZapRuleAction>();
  for (const line of tsv.split("\n")) {
    if (!line.trim() || line.startsWith("#")) continue;
    const [id, action] = line.split("\t").map((s) => s.trim());
    if (id && (action === "IGNORE" || action === "INFO" || action === "WARN" || action === "FAIL")) rules.set(id, action);
  }
  return rules;
}

/**
 * A rules file's `OUTOFSCOPE` lines (`<rule ids, or *>\tOUTOFSCOPE\t<URL regex>`):
 * URLs the listed rules shouldn't report on. Like ZAP, a regex matches from
 * the start of the URL.
 */
export function parseZapOutOfScope(tsv: string): { ids: string[]; url: RegExp }[] {
  const scopes: { ids: string[]; url: RegExp }[] = [];
  for (const line of tsv.split("\n")) {
    if (line.startsWith("#")) continue;
    const [ids, action, pattern] = line.replace(/\r$/, "").split("\t");
    if (action?.trim() !== "OUTOFSCOPE" || !ids || !pattern) continue;
    scopes.push({ ids: ids.split(",").map((i) => i.trim()), url: new RegExp(`^(?:${pattern})`) });
  }
  return scopes;
}

/** Options for `parseZap`. */
export interface ParseZapOptions {
  /**
   * The product's rules file for this host. ZAP's JSON report keeps alerts
   * the rules ignore, so they're applied here: `IGNORE` drops an alert,
   * `INFO` records it as info, `WARN` caps it at a warning, `FAIL` fails the
   * scan whatever its risk, and `OUTOFSCOPE` drops the URLs it matches.
   */
  rules?: string;
}

const stripHtml = (html: string) =>
  html
    .replace(/<\/p>\s*<p>/g, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .trim();

/**
 * Parses a ZAP baseline JSON report (`zap-baseline.py -J`) into findings and
 * a status: a high or medium risk alert fails, a low one warns,
 * informational ones pass, after the rules file has its say.
 */
export function parseZap(json: string, options: ParseZapOptions = {}): ParsedScan {
  const report = JSON.parse(json) as ZapReport;
  if (!report || typeof report !== "object" || !Array.isArray(report.site)) {
    throw new Error("Not a ZAP JSON report (expected site)");
  }
  const rules = parseZapRules(options.rules ?? "");
  const outOfScope = parseZapOutOfScope(options.rules ?? "");
  const inScope = (rule: string, uri: string) =>
    !outOfScope.some((o) => (o.ids.includes("*") || o.ids.includes(rule)) && o.url.test(uri));
  const findings: ScanFinding[] = [];
  let status: ParsedScan["status"] = "pass";
  const worsen = (s: ParsedScan["status"]) => {
    if (s === "fail" || (s === "warn" && status === "pass")) status = s;
  };
  for (const site of report.site) {
    for (const a of site.alerts ?? []) {
      const rule = a.pluginid ?? "";
      const action = rules.get(rule);
      if (action === "IGNORE") continue;
      const instances = a.instances ?? [];
      const kept = instances.filter((i) => !i.uri || inScope(rule, i.uri));
      // Every place it was seen is out of scope: not a finding.
      if (instances.length > 0 && kept.length === 0) continue;
      const risk = RISK[a.riskcode ?? ""] ?? "info";
      const severity = action === "INFO" ? "info" : risk;
      if (action === "FAIL") worsen("fail");
      else if (action === "WARN") worsen(severity === "info" ? "pass" : "warn");
      else worsen(severity === "high" || severity === "medium" ? "fail" : severity === "low" ? "warn" : "pass");
      const uris = kept.map((i) => i.uri).filter((u): u is string => Boolean(u));
      const count = kept.length < instances.length ? uris.length : Number(a.count ?? uris.length) || uris.length;
      const where = uris[0] ?? site["@name"] ?? "";
      findings.push({
        severity,
        title: clip(a.name ?? a.alert ?? `ZAP rule ${rule}`, 300),
        ...(rule ? { rule: clip(rule, 200) } : {}),
        ...(a.desc ? { detail: clip(stripHtml(a.desc), 2000) } : {}),
        ...(where ? { location: clip(count > 1 ? `${where} (and ${count - 1} more)` : where, 500) } : {}),
      });
    }
  }
  return toParsedScan(status, findings);
}
