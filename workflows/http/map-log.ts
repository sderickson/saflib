import type { WorkflowLogRow } from "@saflib/workflows-db";
import type { WorkflowLogEntry } from "@saflib/workflows-spec";

/** Maps a `workflows-db` log row to the wire `WorkflowLogEntry`: date fields → ISO strings. */
export function mapLogToWire(log: WorkflowLogRow): WorkflowLogEntry {
  const { created_at, ...rest } = log;
  return {
    ...rest,
    created_at: created_at.toISOString(),
  };
}
