[**@saflib/vendors-s3**](../../../index.md)

---

# Class: S3ObjectStore

ObjectStore over any S3-compatible service: AWS S3, DigitalOcean
Spaces, and others that speak the S3 API. Create one with
`createS3ObjectStore`, which substitutes an in-memory store in tests.

## Extends

- `ObjectStore`

## Constructors

### Constructor

> **new S3ObjectStore**(`options`): `S3ObjectStore`

#### Parameters

| Parameter | Type                                                            |
| --------- | --------------------------------------------------------------- |
| `options` | [`S3ObjectStoreOptions`](../interfaces/S3ObjectStoreOptions.md) |

#### Returns

`S3ObjectStore`

#### Overrides

`ObjectStore.constructor`

## Properties

### bucketName

> `protected` `readonly` **bucketName**: `string`

---

### ensureBucket

> `protected` `readonly` **ensureBucket**: `boolean`

---

### keyPrefix

> `protected` `readonly` **keyPrefix**: `string`

---

### publicRead

> `protected` `readonly` **publicRead**: `boolean`

---

### publicUrlBase

> `protected` `readonly` **publicUrlBase**: `string` \| `undefined`

## Accessors

### client

#### Get Signature

> **get** `protected` **client**(): `S3Client`

##### Returns

`S3Client`

## Methods

### deleteFile()

> **deleteFile**(`path`): `Promise`\<`ReturnsError`\<\{ `success`: `boolean`; \}, `PathTraversalError` \| `StorageError`\>\>

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `path`    | `string` |

#### Returns

`Promise`\<`ReturnsError`\<\{ `success`: `boolean`; \}, `PathTraversalError` \| `StorageError`\>\>

#### Overrides

`ObjectStore.deleteFile`

---

### getFileInfo()

> **getFileInfo**(`path`): `Promise`\<`ReturnsError`\<`StorageFileEntry`, `PathTraversalError` \| `StorageError` \| `FileNotFoundError`\>\>

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `path`    | `string` |

#### Returns

`Promise`\<`ReturnsError`\<`StorageFileEntry`, `PathTraversalError` \| `StorageError` \| `FileNotFoundError`\>\>

#### Overrides

`ObjectStore.getFileInfo`

---

### getPublicUrl()

> **getPublicUrl**(`path`): `Promise`\<`string`\>

The public URL for a store path. Only reachable without credentials when
the object was uploaded with `publicRead`.

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `path`    | `string` |

#### Returns

`Promise`\<`string`\>

---

### getScopedPath()

> `protected` **getScopedPath**(`path`): `string`

The object key for a store path: validated, under [S3ObjectStoreOptions.keyPrefix](../interfaces/S3ObjectStoreOptions.md#keyprefix).

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `path`    | `string` |

#### Returns

`string`

#### Overrides

`ObjectStore.getScopedPath`

---

### listFiles()

> **listFiles**(`prefix?`): `Promise`\<`ReturnsError`\<`StorageFileEntry`[], `PathTraversalError` \| `StorageError`\>\>

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `prefix?` | `string` |

#### Returns

`Promise`\<`ReturnsError`\<`StorageFileEntry`[], `PathTraversalError` \| `StorageError`\>\>

#### Overrides

`ObjectStore.listFiles`

---

### normalizePath()

> `protected` **normalizePath**(`path`): `string`

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `path`    | `string` |

#### Returns

`string`

#### Inherited from

`ObjectStore.normalizePath`

---

### readFile()

> **readFile**(`path`, `options?`): `Promise`\<`ReturnsError`\<`Readable`, `PathTraversalError` \| `StorageError` \| `FileNotFoundError`\>\>

#### Parameters

| Parameter  | Type              |
| ---------- | ----------------- |
| `path`     | `string`          |
| `options?` | `ReadFileOptions` |

#### Returns

`Promise`\<`ReturnsError`\<`Readable`, `PathTraversalError` \| `StorageError` \| `FileNotFoundError`\>\>

#### Overrides

`ObjectStore.readFile`

---

### toStorePath()

> `protected` **toStorePath**(`key`): `string`

The store path for an object key (the key without the prefix).

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `key`     | `string` |

#### Returns

`string`

---

### uploadFile()

> **uploadFile**(`path`, `stream`, `metadata?`): `Promise`\<`ReturnsError`\<`UploadFileResult`, `PathTraversalError` \| `StorageError`\>\>

#### Parameters

| Parameter   | Type                           |
| ----------- | ------------------------------ |
| `path`      | `string`                       |
| `stream`    | `Readable`                     |
| `metadata?` | `Record`\<`string`, `string`\> |

#### Returns

`Promise`\<`ReturnsError`\<`UploadFileResult`, `PathTraversalError` \| `StorageError`\>\>

#### Overrides

`ObjectStore.uploadFile`

---

### upsertContainer()

> **upsertContainer**(): `Promise`\<`ReturnsError`\<`UpsertContainerResult`, `StorageError`\>\>

Creates the bucket when it doesn't exist. Checks once per instance; later
calls report `skipped`. The bucket is private either way: public objects
get their own ACL on upload.

#### Returns

`Promise`\<`ReturnsError`\<`UpsertContainerResult`, `StorageError`\>\>

#### Overrides

`ObjectStore.upsertContainer`

---

### validatePath()

> `protected` **validatePath**(`path`): `string`

#### Parameters

| Parameter | Type     |
| --------- | -------- |
| `path`    | `string` |

#### Returns

`string`

#### Inherited from

`ObjectStore.validatePath`
