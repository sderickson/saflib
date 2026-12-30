/**
 * A line of a conversation. `you`: a message to the agent. `agent`: what it
 * says. `tool`: something it does. `done` and `failed` end a turn. `copied`:
 * its commits reached the checkout.
 */
export interface TurnEvent {
  kind: "you" | "agent" | "tool" | "done" | "failed" | "copied";
  text: string;
  /** For a tool, what it was given (a command, a file), when the text is only a description. */
  detail?: string;
}

const DETAIL_LENGTH = 4000;

/** The conversation's lines in one of Claude Code's `stream-json` events. */
export function turnEvents(event: Record<string, unknown>): TurnEvent[] {
  if (event.type === "assistant") {
    const { content = [] } = (event.message ?? {}) as { content?: Record<string, unknown>[] };
    return content.flatMap((block): TurnEvent[] => {
      if (block.type === "text") return [{ kind: "agent", text: String(block.text) }];
      if (block.type !== "tool_use") return [];
      const input = (block.input ?? {}) as Record<string, unknown>;
      const about = input.description ?? input.file_path ?? input.pattern ?? input.command ?? "";
      const detail = input.command ?? input.new_string ?? input.content;
      return [
        {
          kind: "tool",
          text: `${block.name}${about ? `: ${String(about).split("\n")[0]!.slice(0, 160)}` : ""}`,
          ...(typeof detail === "string" ? { detail: detail.slice(0, DETAIL_LENGTH) } : {}),
        },
      ];
    });
  }
  if (event.type === "result") {
    const time = typeof event.duration_ms === "number" ? ` in ${Math.round(event.duration_ms / 1000)}s` : "";
    const cost = typeof event.total_cost_usd === "number" ? ` (about $${event.total_cost_usd.toFixed(2)} at API prices, whole conversation)` : "";
    return event.is_error
      ? [{ kind: "failed", text: `Failed${time}: ${String(event.result ?? event.subtype)}` }]
      : [{ kind: "done", text: `Done${time}${cost}` }];
  }
  return [];
}
