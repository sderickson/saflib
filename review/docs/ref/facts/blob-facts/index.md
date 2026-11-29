[**@saflib/review**](../../index.md)

---

# facts/blob-facts

## Interfaces

| Interface                                                      | Description                                                                                                                    |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| [BlobFact](interfaces/BlobFact.md)                             | Path-agnostic parse results for one git blob.                                                                                  |
| [BlobFactStore](interfaces/BlobFactStore.md)                   | Where facts are kept between runs: the dev site uses its database, the CLI a cache directory (see `createDirectoryFactStore`). |
| [EnsureBlobFactsOptions](interfaces/EnsureBlobFactsOptions.md) | -                                                                                                                              |

## Variables

| Variable                                           | Description                                                  |
| -------------------------------------------------- | ------------------------------------------------------------ |
| [ANALYZER\_VERSION](variables/ANALYZER_VERSION.md) | Bump when specialty shape or extractors change incompatibly. |

## Functions

| Function                                        | Description                                                                                 |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------- |
| [ensureBlobFacts](functions/ensureBlobFacts.md) | Facts for the given blobs (current analyzer version), parsing and storing the missing ones. |
| [parseBlobFact](functions/parseBlobFact.md)     | Parse one blob's source into its facts.                                                     |
