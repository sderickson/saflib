[**@saflib/review**](../../../index.md)

---

# Function: packagesDependingOn()

> **packagesDependingOn**(`manifests`, `package_name`, `kind`): [`PackageManifest`](../interfaces/PackageManifest.md)[]

## Parameters

| Parameter      | Type                                                                                                                                                                                                                |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `manifests`    | [`PackageManifest`](../interfaces/PackageManifest.md)[]                                                                                                                                                             |
| `package_name` | `string`                                                                                                                                                                                                            |
| `kind`         | `"test"` \| `"app"` \| `"http-app"` \| `"http"` \| `"http-common"` \| `"domain"` \| `"integration"` \| `"db"` \| `"spec"` \| `"objects"` \| `"spa"` \| `"vue"` \| `"sdk"` \| `"sdk-common"` \| `"lib"` \| `"other"` |

## Returns

[`PackageManifest`](../interfaces/PackageManifest.md)[]
