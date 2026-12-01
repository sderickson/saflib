import { describe, it, expect } from "vitest";
import { Readable } from "node:stream";
import { text } from "node:stream/consumers";
import { S3Client } from "@aws-sdk/client-s3";
import { FileNotFoundError, PathTraversalError, StorageError } from "@saflib/object-store";
import { S3ObjectStore } from "./S3ObjectStore.ts";

type Sent = { name: string; input: Record<string, unknown> };

/** An S3Client whose `send` answers from an in-memory bucket and records each command. */
function fakeClient(options: { endpoint?: string; bucketExists?: boolean } = {}) {
  const client = new S3Client({
    region: "us-east-1",
    endpoint: options.endpoint ?? "https://nyc3.digitaloceanspaces.com",
    credentials: { accessKeyId: "test", secretAccessKey: "test" },
  });
  const objects = new Map<string, { body: Buffer; contentType?: string; metadata?: Record<string, string>; acl?: string }>();
  const sent: Sent[] = [];
  let bucketExists = options.bucketExists ?? true;
  const notFound = (name: string) => Object.assign(new Error(name), { name, $metadata: { httpStatusCode: 404 } });
  (client as unknown as { send: (command: { constructor: { name: string }; input: Record<string, unknown> }) => Promise<unknown> }).send = async (command) => {
    const name = command.constructor.name.replace(/Command$/, "");
    const input = command.input;
    sent.push({ name, input });
    const key = input.Key as string;
    switch (name) {
      case "PutObject": {
        const body = input.Body as Readable | Buffer | string;
        const buf = Buffer.isBuffer(body) ? body : typeof body === "string" ? Buffer.from(body) : Buffer.from(await text(body));
        objects.set(key, { body: buf, contentType: input.ContentType as string, metadata: input.Metadata as Record<string, string>, acl: input.ACL as string });
        return { ETag: '"etag"' };
      }
      case "HeadObject": {
        const object = objects.get(key);
        if (!object) throw notFound("NotFound");
        return { ContentLength: object.body.length, ContentType: object.contentType, Metadata: object.metadata, ETag: '"etag"' };
      }
      case "GetObject": {
        const object = objects.get(key);
        if (!object) throw notFound("NoSuchKey");
        const match = /^bytes=(\d+)-(\d*)$/.exec((input.Range as string) ?? "");
        const body = match ? object.body.subarray(Number(match[1]), match[2] ? Number(match[2]) + 1 : undefined) : object.body;
        return { Body: Readable.from([body]) };
      }
      case "DeleteObject":
        objects.delete(key);
        return {};
      case "ListObjectsV2":
        return {
          Contents: [...objects.entries()]
            .filter(([k]) => k.startsWith((input.Prefix as string) ?? ""))
            .map(([k, o]) => ({ Key: k, Size: o.body.length })),
          IsTruncated: false,
        };
      case "HeadBucket":
        if (!bucketExists) throw notFound("NotFound");
        return {};
      case "CreateBucket":
        bucketExists = true;
        return {};
      default:
        throw new Error(`unexpected command ${name}`);
    }
  };
  return { client, objects, sent };
}

describe("S3ObjectStore", () => {
  it("uploads under the key prefix with content type, metadata and public-read", async () => {
    const { client, objects } = fakeClient();
    const store = new S3ObjectStore({ bucketName: "files", keyPrefix: "part-files", publicRead: true, client });

    const { result, error } = await store.uploadFile("p1/photo/a.png", Readable.from(["hello"]), {
      mimetype: "image/png",
      filename: "a é.png",
    });

    expect(error).toBeUndefined();
    expect(result?.url).toBe("https://files.nyc3.digitaloceanspaces.com/part-files/p1/photo/a.png");
    expect(result?.storageObject?.path).toBe("p1/photo/a.png");
    const stored = objects.get("part-files/p1/photo/a.png");
    expect(stored?.body.toString()).toBe("hello");
    expect(stored?.contentType).toBe("image/png");
    expect(stored?.acl).toBe("public-read");
    expect(stored?.metadata).toEqual({ filename: "a _.png" });
  });

  it("leaves objects private unless publicRead is set", async () => {
    const { client, objects } = fakeClient();
    const store = new S3ObjectStore({ bucketName: "files", client });
    await store.uploadFile("a.txt", Readable.from(["x"]));
    expect(objects.get("a.txt")?.acl).toBeUndefined();
  });

  it("uses publicUrlBase for public URLs when given", async () => {
    const { client } = fakeClient();
    const store = new S3ObjectStore({ bucketName: "files", keyPrefix: "logos", publicUrlBase: "https://cdn.example.com/", client });
    expect(await store.getPublicUrl("o1/my logo.png")).toBe("https://cdn.example.com/logos/o1/my%20logo.png");
  });

  it("reads whole files and inclusive byte ranges", async () => {
    const { client } = fakeClient();
    const store = new S3ObjectStore({ bucketName: "files", client });
    await store.uploadFile("a.txt", Readable.from(["0123456789"]));

    expect(await text((await store.readFile("a.txt")).result!)).toBe("0123456789");
    expect(await text((await store.readFile("a.txt", { start: 2, end: 4 })).result!)).toBe("234");
  });

  it("reports missing files as FileNotFoundError", async () => {
    const { client } = fakeClient();
    const store = new S3ObjectStore({ bucketName: "files", client });
    expect((await store.readFile("nope.txt")).error).toBeInstanceOf(FileNotFoundError);
    expect((await store.getFileInfo("nope.txt")).error).toBeInstanceOf(FileNotFoundError);
  });

  it("lists files under the prefix with store paths", async () => {
    const { client } = fakeClient();
    const store = new S3ObjectStore({ bucketName: "files", keyPrefix: "logos", client });
    const other = new S3ObjectStore({ bucketName: "files", keyPrefix: "part-files", client });
    await store.uploadFile("o1/a.png", Readable.from(["a"]));
    await other.uploadFile("p1/b.png", Readable.from(["b"]));

    const { result } = await store.listFiles();
    expect(result?.map((f) => f.path)).toEqual(["o1/a.png"]);
  });

  it("deletes files, and errors for missing ones", async () => {
    const { client, objects } = fakeClient();
    const store = new S3ObjectStore({ bucketName: "files", client });
    await store.uploadFile("a.txt", Readable.from(["x"]));

    expect((await store.deleteFile("a.txt")).result).toEqual({ success: true });
    expect(objects.has("a.txt")).toBe(false);
    expect((await store.deleteFile("a.txt")).error).toBeInstanceOf(StorageError);
  });

  it("rejects path traversal", async () => {
    const { client } = fakeClient();
    const store = new S3ObjectStore({ bucketName: "files", client });
    expect((await store.readFile("../secret")).error).toBeInstanceOf(PathTraversalError);
  });

  it("creates the bucket when missing, once", async () => {
    const { client, sent } = fakeClient({ bucketExists: false });
    const store = new S3ObjectStore({ bucketName: "files", client });

    expect((await store.upsertContainer()).result).toEqual({ success: true, created: true });
    expect((await store.upsertContainer()).result).toEqual({ success: true, skipped: true });
    expect(sent.filter((s) => s.name === "CreateBucket")).toHaveLength(1);
  });

  it("creates a missing bucket before the first upload with ensureBucket", async () => {
    const { client, sent, objects } = fakeClient({ bucketExists: false });
    const store = new S3ObjectStore({ bucketName: "files", ensureBucket: true, client });

    await store.uploadFile("a.txt", Readable.from(["x"]));
    await store.uploadFile("b.txt", Readable.from(["y"]));

    expect(sent.filter((s) => s.name === "CreateBucket")).toHaveLength(1);
    expect(sent.filter((s) => s.name === "HeadBucket")).toHaveLength(1);
    expect(objects.has("b.txt")).toBe(true);
  });

  it("leaves an existing bucket alone", async () => {
    const { client, sent } = fakeClient({ bucketExists: true });
    const store = new S3ObjectStore({ bucketName: "files", client });
    expect((await store.upsertContainer()).result).toEqual({ success: true, created: false });
    expect(sent.some((s) => s.name === "CreateBucket")).toBe(false);
  });
});
