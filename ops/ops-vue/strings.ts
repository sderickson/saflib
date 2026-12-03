// BEGIN WORKFLOW AREA string-imports FOR vue/add-library-page
import { build_chip } from "#internal/components/BuildChip.strings.ts";
import { ops_overview } from "#internal/components/OpsOverview.strings.ts";
import { health_pill } from "#internal/components/HealthPill.strings.ts";
import { traffic_chip } from "#internal/components/TrafficChip.strings.ts";
import { ops_alerts } from "#internal/pages/Alerts.strings.ts";
import { ops_analytics } from "#internal/pages/Analytics.strings.ts";
import { ops_backups } from "#internal/pages/Backups.strings.ts";
import { ops_dependencies } from "#internal/pages/Dependencies.strings.ts";
import { ops_diagnostics } from "#internal/pages/Diagnostics.strings.ts";
import { ops_issues } from "#internal/pages/Issues.strings.ts";
import { ops_logs } from "#internal/pages/Logs.strings.ts";
import { ops_metrics } from "#internal/pages/OpsMetrics.strings.ts";
import { ops_tokens } from "#internal/pages/OpsTokens.strings.ts";
import { ops_security_scans } from "#internal/pages/SecurityScans.strings.ts";
// END WORKFLOW AREA

/**
 * All of ops-vue's copy, for translation: SPAs that use these pages spread
 * `ops_vue_strings` into their own strings (so the keys match), and the
 * pages look strings up through `useReverseT` from `#i18n.ts`.
 */
export const ops_vue_strings = {
  // BEGIN WORKFLOW AREA string-object FOR vue/add-library-page
  build_chip,
  ops_overview,
  health_pill,
  traffic_chip,
  ops_alerts,
  ops_analytics,
  ops_backups,
  ops_dependencies,
  ops_diagnostics,
  ops_issues,
  ops_logs,
  ops_metrics,
  ops_tokens,
  ops_security_scans,
  // END WORKFLOW AREA
};
