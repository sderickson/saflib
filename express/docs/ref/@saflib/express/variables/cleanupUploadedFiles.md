[**@saflib/express**](../../../index.md)

---

# Variable: cleanupUploadedFiles

> `const` **cleanupUploadedFiles**: `Handler`

Delete disk-stored uploads once the response is done. Multer writes files
before auth and validation run, so a rejected request (401, 403, 4xx) would
otherwise leave them in the temp dir for good. Handlers must finish with
their temp files before responding; moved files are skipped (ENOENT).
