[**@saflib/audit-db**](../index.md)

---

# zstd

## Functions

| Function                              | Description                                                                                                                        |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| [compress](functions/compress.md)     | Compress with Node's built-in zstd (no native addon). Level matches the former `@mongodb-js/zstd` default used by audit seal (19). |
| [decompress](functions/decompress.md) | Decompress zstd bytes produced by [compress](functions/compress.md) or the `zstd` CLI.                                             |
