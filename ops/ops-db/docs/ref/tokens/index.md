[**@saflib/ops-db**](../index.md)

---

# tokens

## Interfaces

| Interface                                      | Description                                                        |
| ---------------------------------------------- | ------------------------------------------------------------------ |
| [MintedOpsToken](interfaces/MintedOpsToken.md) | A freshly minted token. `token` is the only copy of the plaintext. |

## Variables

| Variable                                                           | Description                                                               |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| [OPS\_TOKEN\_DISPLAY\_CHARS](variables/OPS_TOKEN_DISPLAY_CHARS.md) | Characters of the secret (after the prefix) kept for display.             |
| [OPS\_TOKEN\_PREFIX](variables/OPS_TOKEN_PREFIX.md)                | Every ops token starts with this, so secret scanners can recognize leaks. |

## Functions

| Function                                            | Description                                                                                                                                             |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [hashOpsToken](functions/hashOpsToken.md)           | Hex SHA-256 of a token. Tokens carry 256 bits of randomness, so a fast hash is enough: there is nothing to brute-force the way there is with passwords. |
| [looksLikeOpsToken](functions/looksLikeOpsToken.md) | Cheap shape check before touching the database.                                                                                                         |
| [mintOpsToken](functions/mintOpsToken.md)           | Mint a new token: the prefix plus 32 random bytes, base64url-encoded.                                                                                   |
