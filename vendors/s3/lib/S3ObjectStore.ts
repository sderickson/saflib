import { Readable } from "node:stream";
import {
  CreateBucketCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  HeadBucketCommand,
  HeadObjectCommand,
  ListObjectsV2Command,
  type HeadObjectCommandOutput,
  type S3Client,
} from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";
import {
  FileNotFoundError,
  ObjectStore,
  PathTraversalError,
  StorageError,
  type ReadFileOptions,
  type StorageFileEntry,
  type UploadFileResult,
} from "@saflib/object-store";
import type { ReturnsError } from "@saflib/utils";
import { getSafReporters } from "@saflib/node";
import { getS3Client } from "./client.ts";

/** Options for {@link S3ObjectStore} and `createS3ObjectStore`. */
export interface S3ObjectStoreOptions {
  /** The bucket (a Space, on DigitalOcean). */
  bucketName: string;
  /**
   * Key prefix every path is stored under, e.g. `part-files` so one bucket
   * holds several stores. No leading or trailing slash needed.
   */
  keyPrefix?: string;
  /**
   * Upload objects with the `public-read` ACL, so their URL (returned from
   * {@link S3ObjectStore.uploadFile}) can be linked to directly. Default false.
   */
  publicRead?: boolean;
  /**
   * Base for public URLs, e.g. a CDN endpoint. Defaults to the bucket's
   * virtual-hosted URL on the client's endpoint.
   */
  publicUrlBase?: string;
  /**
   * Before the first upload, create the bucket if it doesn't exist (see
   * {@link S3ObjectStore.upsertContainer}). Needs keys allowed to create
   * buckets. Default false.
   */
  ensureBucket?: boolean;
  /** Client to use; defaults to the shared {@link getS3Client}. */
  client?: S3Client;
}

type UpsertContainerResult = {
  success: boolean;
  created?: boolean;
  updated?: boolean;
  skipped?: boolean;
  url?: string;
};

/**
 * {@link ObjectStore} over any S3-compatible service: AWS S3, DigitalOcean
 * Spaces, and others that speak the S3 API. Create one with
 * `createS3ObjectStore`, which substitutes an in-memory store in tests.
 */
export class S3ObjectStore extends ObjectStore {
  protected readonly bucketName: string;
  protected readonly keyPrefix: string;
  protected readonly publicRead: boolean;
  protected readonly publicUrlBase: string | undefined;
  protected readonly ensureBucket: boolean;
  private readonly injectedClient: S3Client | undefined;
  private bucketChecked = false;

  constructor(options: S3ObjectStoreOptions) {
    super();
    this.bucketName = options.bucketName;
    this.keyPrefix = this.normalizePath(options.keyPrefix ?? "");
    this.publicRead = options.publicRead ?? false;
    this.publicUrlBase = options.publicUrlBase?.replace(/\/+$/, "");
    this.ensureBucket = options.ensureBucket ?? false;
    this.injectedClient = options.client;
  }

  protected get client(): S3Client {
    return this.injectedClient ?? getS3Client();
  }

  /** The object key for a store path: validated, under {@link S3ObjectStoreOptions.keyPrefix}. */
  protected override getScopedPath(path: string): string {
    const key = this.validatePath(path);
    return this.keyPrefix ? `${this.keyPrefix}/${key}` : key;
  }

  /** The store path for an object key (the key without the prefix). */
  protected toStorePath(key: string): string {
    return this.keyPrefix && key.startsWith(this.keyPrefix + "/")
      ? key.slice(this.keyPrefix.length + 1)
      : key;
  }

  /**
   * The public URL for a store path. Only reachable without credentials when
   * the object was uploaded with `publicRead`.
   */
  async getPublicUrl(path: string): Promise<string> {
    const key = this.getScopedPath(path)
      .split("/")
      .map(encodeURIComponent)
      .join("/");
    if (this.publicUrlBase) return `${this.publicUrlBase}/${key}`;
    const endpoint = await this.client.config.endpoint?.();
    if (endpoint) {
      const port = endpoint.port ? `:${endpoint.port}` : "";
      if (this.client.config.forcePathStyle) {
        return `${endpoint.protocol}//${endpoint.hostname}${port}/${this.bucketName}/${key}`;
      }
      return `${endpoint.protocol}//${this.bucketName}.${endpoint.hostname}${port}/${key}`;
    }
    const region = await this.client.config.region();
    return `https://${this.bucketName}.s3.${region}.amazonaws.com/${key}`;
  }

  async uploadFile(
    path: string,
    stream: Readable,
    metadata?: Record<string, string>,
  ): Promise<ReturnsError<UploadFileResult, PathTraversalError | StorageError>> {
    let key: string;
    try {
      key = this.getScopedPath(path);
    } catch (error) {
      if (error instanceof PathTraversalError) return { error };
      throw error;
    }
    const { mimetype, ...rest } = metadata ?? {};
    if (this.ensureBucket) {
      const upserted = await this.upsertContainer();
      if (upserted.error) return { error: upserted.error };
    }
    try {
      await new Upload({
        client: this.client,
        params: {
          Bucket: this.bucketName,
          Key: key,
          Body: stream,
          ContentType: mimetype || "application/octet-stream",
          Metadata: toS3Metadata({
            filename: path.split("/").pop() || path,
            ...rest,
          }),
          ...(this.publicRead ? { ACL: "public-read" as const } : {}),
        },
      }).done();
      const head = await this.client.send(
        new HeadObjectCommand({ Bucket: this.bucketName, Key: key }),
      );
      return {
        result: {
          success: true,
          url: await this.getPublicUrl(path),
          storageObject: this.toEntry(key, head),
        },
      };
    } catch (error) {
      return { error: this.storageError("Error uploading file", error) };
    }
  }

  async listFiles(
    prefix?: string,
  ): Promise<ReturnsError<StorageFileEntry[], PathTraversalError | StorageError>> {
    let keyPrefix: string | undefined;
    try {
      keyPrefix = prefix
        ? this.getScopedPath(prefix)
        : this.keyPrefix
          ? `${this.keyPrefix}/`
          : undefined;
    } catch (error) {
      if (error instanceof PathTraversalError) return { error };
      throw error;
    }
    try {
      const files: StorageFileEntry[] = [];
      let token: string | undefined;
      do {
        const page = await this.client.send(
          new ListObjectsV2Command({
            Bucket: this.bucketName,
            Prefix: keyPrefix,
            ContinuationToken: token,
          }),
        );
        for (const object of page.Contents ?? []) {
          if (!object.Key) continue;
          files.push({
            path: this.toStorePath(object.Key),
            name: object.Key,
            id: object.Key,
            bucket: this.bucketName,
            size: object.Size,
            etag: object.ETag,
            storageClass: object.StorageClass,
            updated: object.LastModified?.toISOString(),
          });
        }
        token = page.IsTruncated ? page.NextContinuationToken : undefined;
      } while (token);
      return { result: files };
    } catch (error) {
      return { error: this.storageError("Error listing files", error) };
    }
  }

  async deleteFile(
    path: string,
  ): Promise<ReturnsError<{ success: boolean }, PathTraversalError | StorageError>> {
    let key: string;
    try {
      key = this.getScopedPath(path);
    } catch (error) {
      if (error instanceof PathTraversalError) return { error };
      throw error;
    }
    try {
      // S3 deletes are idempotent; check first so a missing object is an
      // error, as with the other stores.
      try {
        await this.client.send(
          new HeadObjectCommand({ Bucket: this.bucketName, Key: key }),
        );
      } catch (error) {
        if (isNotFound(error)) {
          return { error: new StorageError(`Object not found: ${key}`) };
        }
        throw error;
      }
      await this.client.send(
        new DeleteObjectCommand({ Bucket: this.bucketName, Key: key }),
      );
      return { result: { success: true } };
    } catch (error) {
      return { error: this.storageError("Error deleting file", error) };
    }
  }

  async readFile(
    path: string,
    options?: ReadFileOptions,
  ): Promise<
    ReturnsError<Readable, PathTraversalError | StorageError | FileNotFoundError>
  > {
    let key: string;
    try {
      key = this.getScopedPath(path);
    } catch (error) {
      if (error instanceof PathTraversalError) return { error };
      throw error;
    }
    try {
      const range =
        options?.start !== undefined || options?.end !== undefined
          ? `bytes=${options?.start ?? 0}-${options?.end ?? ""}`
          : undefined;
      const response = await this.client.send(
        new GetObjectCommand({ Bucket: this.bucketName, Key: key, Range: range }),
      );
      if (!(response.Body instanceof Readable)) {
        return { error: new StorageError("Unexpected response body") };
      }
      return { result: response.Body };
    } catch (error) {
      if (isNotFound(error)) return { error: new FileNotFoundError(path) };
      return { error: this.storageError("Error reading file", error) };
    }
  }

  async getFileInfo(
    path: string,
  ): Promise<
    ReturnsError<StorageFileEntry, PathTraversalError | StorageError | FileNotFoundError>
  > {
    let key: string;
    try {
      key = this.getScopedPath(path);
    } catch (error) {
      if (error instanceof PathTraversalError) return { error };
      throw error;
    }
    try {
      const head = await this.client.send(
        new HeadObjectCommand({ Bucket: this.bucketName, Key: key }),
      );
      return { result: this.toEntry(key, head) };
    } catch (error) {
      if (isNotFound(error)) return { error: new FileNotFoundError(path) };
      return { error: this.storageError("Error reading file info", error) };
    }
  }

  /**
   * Creates the bucket when it doesn't exist. Checks once per instance; later
   * calls report `skipped`. The bucket is private either way: public objects
   * get their own ACL on upload.
   */
  async upsertContainer(): Promise<ReturnsError<UpsertContainerResult, StorageError>> {
    if (this.bucketChecked) return { result: { success: true, skipped: true } };
    try {
      try {
        await this.client.send(new HeadBucketCommand({ Bucket: this.bucketName }));
        this.bucketChecked = true;
        return { result: { success: true, created: false } };
      } catch (error) {
        if (!isNotFound(error)) throw error;
      }
      await this.client.send(new CreateBucketCommand({ Bucket: this.bucketName }));
      this.bucketChecked = true;
      getSafReporters().log.info(`Created bucket ${this.bucketName}`);
      return { result: { success: true, created: true } };
    } catch (error) {
      return { error: this.storageError(`Error upserting bucket ${this.bucketName}`, error) };
    }
  }

  private toEntry(key: string, head: HeadObjectCommandOutput): StorageFileEntry {
    return {
      path: this.toStorePath(key),
      name: key,
      id: key,
      bucket: this.bucketName,
      size: head.ContentLength,
      contentType: head.ContentType,
      etag: head.ETag,
      storageClass: head.StorageClass,
      updated: head.LastModified?.toISOString(),
      metadata: head.Metadata,
    };
  }

  private storageError(message: string, error: unknown): StorageError {
    getSafReporters().logError(error);
    return new StorageError(message, error instanceof Error ? error : undefined);
  }
}

/** S3 user metadata travels in headers: ASCII only, no empty values. */
function toS3Metadata(metadata: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(metadata)) {
    if (value == null || value === "") continue;
    out[key.toLowerCase()] = String(value).replace(/[^\x20-\x7E]/g, "_");
  }
  return out;
}

function isNotFound(error: unknown): boolean {
  const e = error as { name?: string; $metadata?: { httpStatusCode?: number } };
  return (
    e?.name === "NotFound" ||
    e?.name === "NoSuchKey" ||
    e?.name === "NoSuchBucket" ||
    e?.$metadata?.httpStatusCode === 404
  );
}
