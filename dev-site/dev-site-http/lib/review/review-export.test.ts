import { describe, expect, it } from "vitest";
import { renderReviewExport, unwrap } from "./review-export.ts";

describe("review export", () => {
  it("joins hard-wrapped paragraphs and list items, leaving code alone", () => {
    expect(unwrap("One line\nwrapped.\n\n- item\n  continued\n- next\n\n```ts\na\nb\n```")).toBe(
      "One line wrapped.\n\n- item continued\n- next\n\n```ts\na\nb\n```",
    );
  });

  it("lists each bundle's commits with subjects, and unclaimed ones", () => {
    const md = renderReviewExport({
      title: "Make it maintainable",
      overview: "Why this\nbranch exists.",
      bundles: [{ kind: "feature", title: "Backups", summary: "Every database,\nbacked up.", commits: ["aaaaaaaa11", "bbbbbbbb22"] }],
      commits: [
        { hash: "aaaaaaaa11", subject: "Add backups" },
        { hash: "bbbbbbbb22", subject: "Backups page" },
        { hash: "cccccccc33", subject: "Stray fix" },
      ],
      unassigned: ["cccccccc33"],
    });
    expect(md).toContain("# Make it maintainable\n\nWhy this branch exists.");
    expect(md).toContain("## Feature: Backups\n\nEvery database, backed up.");
    expect(md).toContain("<details><summary>2 commits</summary>\n\n- `aaaaaaaa` Add backups\n- `bbbbbbbb` Backups page\n\n</details>");
    expect(md).toContain("## Not in a bundle yet\n\n- `cccccccc` Stray fix");
  });

  it("lists each bundle's decisions: the current option, the settled text, or open", () => {
    const markdown = renderReviewExport({
      title: "T",
      overview: "O",
      bundles: [
        {
          kind: "feature",
          title: "Audit",
          summary: "S",
          commits: [],
          questions: [
            { prompt: "Always mount the seal route?", options: [{ label: "Always", current: false }, { label: "Only when set up", current: true }], current_text: null },
            { prompt: "Anything to rename?", options: [], current_text: "Renamed to seal-on-demand." },
            { prompt: "Other notes?", options: [], current_text: null },
          ],
        },
      ],
      commits: [],
      unassigned: [],
    });
    expect(markdown).toContain(
      "**Decisions**\n\n- **Always mount the seal route?** Only when set up\n- **Anything to rename?** Renamed to seal-on-demand.\n- **Other notes?** _Open._\n",
    );
  });
});
