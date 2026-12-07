[**@saflib/git**](../../index.md)

---

# objects/write-blob

## Functions

| Function                            | Description                                                                                                                                                                                                                                                       |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [writeBlob](functions/writeBlob.md) | Writes `content` into the object database as a blob, without touching the working tree or index. Content-addressed — writing the same bytes twice (even for a different logical file) yields the same hash. Accepts a Buffer for binary files (fonts, images, …). |
