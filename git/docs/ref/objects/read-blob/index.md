[**@saflib/git**](../../index.md)

---

# objects/read-blob

## Functions

| Function                            | Description                                                                                                                                                                             |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [readBlob](functions/readBlob.md)   | Read a blob's contents by hash without checking anything out. Returns the raw file text (git stores blobs without a trailing newline of its own beyond what the file itself contained). |
| [readBlobs](functions/readBlobs.md) | Read many blobs in one `git cat-file --batch` invocation. Missing/invalid objects are omitted from the result map (caller treats as miss).                                              |
