[**@saflib/ops-db**](../../../index.md)

---

# queries/ops-graph-keys/graph-keys

## Variables

| Variable                                                    | Description                                                                 |
| ----------------------------------------------------------- | --------------------------------------------------------------------------- |
| [findActiveGraphKey](variables/findActiveGraphKey.md)       | An active key by id, for verifying a link; undefined if unknown or revoked. |
| [getOrCreateSigningKey](variables/getOrCreateSigningKey.md) | The newest active signing key, creating one if there is none.               |
| [revokeGraphKey](variables/revokeGraphKey.md)               | Revoke a key: every link it signed stops rendering.                         |
