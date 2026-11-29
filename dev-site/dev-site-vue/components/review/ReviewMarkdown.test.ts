import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import ReviewMarkdown from "./ReviewMarkdown.vue";

describe("ReviewMarkdown", () => {
  it("renders markdown and shows raw HTML as text", () => {
    const w = mount(ReviewMarkdown, { props: { source: "Frames like <anonymous> and <script>alert(1)</script>, plus **bold** and `<T>`." } });
    expect(w.find("script").exists()).toBe(false);
    expect(w.find("strong").text()).toBe("bold");
    expect(w.text()).toContain("<anonymous>");
    expect(w.find("code").text()).toBe("<T>");
  });
});
