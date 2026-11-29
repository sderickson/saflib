[**@saflib/product-workflows**](../../index.md)

---

# Interface: InitProductWorkflowContext

## Extends

- `ParsePackageNameOutput`

## Properties

### domainName

> **domainName**: `string`

---

### embeddedProductMonorepo

> **embeddedProductMonorepo**: `boolean`

True when init cwd is a product root with a nested `saflib/` workspace.

---

### escapedDomainName

> **escapedDomainName**: `string`

`domainName` escaped for a regex (`__escaped-domain-name__`, e.g. in CORS patterns).

---

### organizationName

> **organizationName**: `string`

Org name, e.g. "foobar" or "".

#### Inherited from

`ParsePackageNameOutput.organizationName`

---

### packageName

> **packageName**: `string`

Full package name, e.g. "@foobar/identity-db".

#### Inherited from

`ParsePackageNameOutput.packageName`

---

### platformExists

> **platformExists**: `boolean`

The repo already has a platform deploy (edge + Kratos); only add the product.

---

### productName

> **productName**: `string`

---

### productOnly

> **productOnly**: `boolean`

---

### serviceName

> **serviceName**: `string`

Service name without org or suffix, e.g. "identity".

#### Inherited from

`ParsePackageNameOutput.serviceName`

---

### sharedPackagePrefix

> **sharedPackagePrefix**: `string`

Prefix shared across a service's packages, e.g. "@foobar/identity".

#### Inherited from

`ParsePackageNameOutput.sharedPackagePrefix`
