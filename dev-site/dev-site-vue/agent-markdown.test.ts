import { describe, expect, it } from "vitest";
import { renderAgentMarkdown } from "./agent-markdown.ts";

describe("renderAgentMarkdown", () => {
  it("renders markdown", () => {
    expect(renderAgentMarkdown("**Done**, see [the docs](https://example.com/a)")).toBe(
      '<p><strong>Done</strong>, see <a href="https://example.com/a" target="_blank" rel="noopener noreferrer">the docs</a></p>\n',
    );
  });

  it.each([
    ["HTML", "a <img src=x onerror=alert(1)>", "<img"],
    ["a block of HTML", "<script>alert(1)</script>", "<script"],
    ["a script link", "[x](javascript:alert(1))", "href"],
    ["an image", "![x](https://tracker.example/a.png)", "<img"],
    ["an image in a link", "[![x](https://tracker.example/a.png)](https://example.com)", "<img"],
  ])("doesn't let %s through", (_name, text, unwanted) => {
    expect(renderAgentMarkdown(text)).not.toContain(unwanted);
  });
});
