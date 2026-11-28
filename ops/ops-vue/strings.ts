/**
 * All of ops-vue's copy, for translation: SPAs that use these pages spread
 * `ops_vue_strings` into their own strings (so the keys match), and the
 * pages look strings up through `useReverseT` from `#i18n.ts`.
 */
import { build_chip } from "./components/BuildChip.strings.ts";
import { ops_overview } from "./components/OpsOverview.strings.ts";
import { ops_alerts } from "./pages/Alerts.strings.ts";
import { ops_analytics } from "./pages/Analytics.strings.ts";
import { ops_backups } from "./pages/Backups.strings.ts";
import { ops_dependencies } from "./pages/Dependencies.strings.ts";
import { ops_diagnostics } from "./pages/Diagnostics.strings.ts";
import { ops_issues } from "./pages/Issues.strings.ts";
import { ops_logs } from "./pages/Logs.strings.ts";
import { ops_metrics } from "./pages/OpsMetrics.strings.ts";
import { ops_tokens } from "./pages/OpsTokens.strings.ts";

export const ops_vue_strings = {
  build_chip,
  ops_overview,
  ops_alerts,
  ops_analytics,
  ops_backups,
  ops_dependencies,
  ops_diagnostics,
  ops_issues,
  ops_logs,
  ops_metrics,
  ops_tokens,
};
