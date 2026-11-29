[**@saflib/imports**](../../../../index.md)

---

# Interface: LayerPackage

## Properties

### core

> **core**: `boolean`

The product's core: `service/`, `clients/` and product-root packages.

---

### dir?

> `optional` **dir?**: `string`

Absolute package directory, for pairing http and sdk packages with their spec.

---

### feature

> **feature**: `string`

Feature id (`service`, `dossier`, …; `""` for product-root packages).

---

### kind?

> `optional` **kind?**: `string`

---

### name

> **name**: `string`

---

### productRoot?

> `optional` **productRoot?**: `string`

Absolute product root (nearest ancestor with a `service/` directory).
Layer rules only apply between packages of the same product; imports of
framework or other products' packages are not layered.
