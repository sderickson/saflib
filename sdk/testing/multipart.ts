/** One part of a multipart/form-data body, from {@link readMultipartParts}. */
export interface MultipartPart {
  /** The form field name. */
  name: string;
  /** The filename, for a file part (`"blob"` under jsdom: see {@link readMultipartParts}). */
  filename?: string;
  /** The part's own Content-Type, if it has one. */
  contentType?: string;
  /** The part's body as text. */
  body: string;
}

/**
 * The parts of a multipart/form-data request, for MSW handlers in upload
 * tests. `request.formData()` can't read bodies built from jsdom's `File`,
 * so this parses the raw body. Under jsdom a `File` loses its name and bytes
 * on the way into Node's request (it reads as an empty part named `"blob"`):
 * there, assert the parts' fields and count. To check names and contents,
 * run the test with `// @vitest-environment node`.
 */
export async function readMultipartParts(request: Request): Promise<MultipartPart[]> {
  const boundary = request.headers.get("content-type")?.match(/boundary=(?:"([^"]+)"|([^;]+))/);
  if (!boundary) throw new Error("readMultipartParts: not a multipart request (no boundary)");
  const delimiter = `--${boundary[1] ?? boundary[2]}`;
  const raw = await request.text();
  return raw
    .split(delimiter)
    .slice(1, -1)
    .map((chunk) => {
      const part = chunk.replace(/^\r\n/, "").replace(/\r\n$/, "");
      const split = part.indexOf("\r\n\r\n");
      const head = split === -1 ? part : part.slice(0, split);
      const body = split === -1 ? "" : part.slice(split + 4);
      const disposition = head.match(/content-disposition:[^\r\n]*/i)?.[0] ?? "";
      return {
        name: disposition.match(/\bname="([^"]*)"/)?.[1] ?? "",
        filename: disposition.match(/\bfilename="([^"]*)"/)?.[1],
        contentType: head.match(/content-type:\s*([^\r\n]+)/i)?.[1]?.trim(),
        body,
      };
    });
}
