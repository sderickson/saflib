import { describe, it, expect } from "vitest";
import { attachmentProblem, formatFileSize } from "./attachment-limits.ts";
import { support_attachments as strings } from "./SupportAttachments.strings.ts";

const file = (type: string, size: number) => new File([new Uint8Array(size)], "f", { type });

describe("attachmentProblem", () => {
  it("passes images and PDFs within the limits", () => {
    expect(attachmentProblem([file("image/png", 10), file("application/pdf", 10)])).toBeNull();
  });

  it("names the first limit broken", () => {
    expect(attachmentProblem(Array.from({ length: 6 }, () => file("image/png", 1)))).toBe(strings.too_many);
    expect(attachmentProblem([file("text/html", 1)])).toBe(strings.wrong_type);
    expect(attachmentProblem([file("image/png", 10 * 1024 * 1024 + 1)])).toBe(strings.too_big);
    expect(attachmentProblem([file("image/png", 8 * 1024 * 1024), file("image/png", 8 * 1024 * 1024)])).toBe(strings.too_big_total);
  });
});

describe("formatFileSize", () => {
  it("reads in KB or MB", () => {
    expect(formatFileSize(48_000)).toBe("47 KB");
    expect(formatFileSize(2.2 * 1024 * 1024)).toBe("2.2 MB");
  });
});
