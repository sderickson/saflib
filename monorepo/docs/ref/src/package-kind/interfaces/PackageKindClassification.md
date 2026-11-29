[**@saflib/monorepo**](../../../index.md)

---

# Interface: PackageKindClassification

## Properties

### kind

> **kind**: `"app"` \| `"http-app"` \| `"http"` \| `"http-common"` \| `"domain"` \| `"integration"` \| `"db"` \| `"spec"` \| `"objects"` \| `"spa"` \| `"vue"` \| `"sdk"` \| `"sdk-common"` \| `"lib"` \| `"test"` \| `"other"`

---

### mixedIdentifiers

> **mixedIdentifiers**: `string`[]

Layer identifier packages (`drizzle` / `express` / `openapi`) this package
depends on when more than one is present.
