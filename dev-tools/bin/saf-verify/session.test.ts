import { describe, expect, it } from "vitest";
import { turnUsedEditTools } from "./session.ts";

const line = (o: unknown) => JSON.stringify(o);
const prompt = (text: string) => line({ type: "user", message: { content: text } });
const tool = (name: string) => line({ type: "assistant", message: { content: [{ type: "tool_use", name, input: {} }] } });
const result = () => line({ type: "user", message: { content: [{ type: "tool_result", content: "ok" }] } });

describe("turnUsedEditTools", () => {
  it("is true when the turn since the last prompt edited a file", () => {
    expect(turnUsedEditTools([prompt("fix it"), tool("Read"), result(), tool("Edit"), result()].join("\n"))).toBe(true);
  });

  it("ignores edits from earlier turns and tool results that look like prompts", () => {
    expect(turnUsedEditTools([prompt("one"), tool("Write"), result(), prompt("two"), tool("Bash"), result()].join("\n"))).toBe(false);
  });

  it("is false for a read-only turn", () => {
    expect(turnUsedEditTools([prompt("look"), tool("Grep"), result()].join("\n"))).toBe(false);
  });
});
