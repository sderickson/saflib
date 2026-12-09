import { describe, it, expect } from "vitest";
import { attachmentResponseHeaders, sniffAttachmentType } from "./attachment-files.ts";

describe("sniffAttachmentType", () => {
  it("knows the accepted types by their bytes", () => {
    expect(sniffAttachmentType(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0]))).toBe("image/png");
    expect(sniffAttachmentType(Buffer.from([0xff, 0xd8, 0xff, 0xe0]))).toBe("image/jpeg");
    expect(sniffAttachmentType(Buffer.from("GIF89a..."))).toBe("image/gif");
    expect(sniffAttachmentType(Buffer.from("RIFF\0\0\0\0WEBPVP8 "))).toBe("image/webp");
    expect(sniffAttachmentType(Buffer.from("%PDF-1.7"))).toBe("application/pdf");
  });

  it("rejects anything else, whatever it's named", () => {
    expect(sniffAttachmentType(Buffer.from("<html><script>"))).toBeNull();
    expect(sniffAttachmentType(Buffer.from(""))).toBeNull();
  });
});

describe("attachmentResponseHeaders", () => {
  it("shows images inline and downloads PDFs, with a safe filename", () => {
    expect(attachmentResponseHeaders("a.png", "image/png")["Content-Disposition"]).toMatch(/^inline;/);
    const pdf = attachmentResponseHeaders('ré"port.pdf', "application/pdf");
    expect(pdf["Content-Disposition"]).toBe(`attachment; filename="r__port.pdf"; filename*=UTF-8''r%C3%A9%22port.pdf`);
    expect(pdf["X-Content-Type-Options"]).toBe("nosniff");
    expect(pdf["Cross-Origin-Resource-Policy"]).toBe("same-site");
  });
});
