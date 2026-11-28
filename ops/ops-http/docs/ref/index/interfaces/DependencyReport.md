[**@saflib/ops-http**](../../index.md)

---

# Interface: DependencyReport

## Properties

### advisories

> **advisories**: `DependencyAdvisory`[]

---

### checked\_at

> **checked\_at**: `string`

---

### direct\_total

> **direct\_total**: `number`

---

### errors

> **errors**: `string`[]

Lookups that failed (the rest of the report still stands).

---

### lockfile\_hash

> **lockfile\_hash**: `string`

---

### node\_version

> **node\_version**: `string`

---

### outdated

> **outdated**: `OutdatedDependency`[]

---

### packages\_total

> **packages\_total**: `number`

---

### runtime

> **runtime**: [`RuntimeComponent`](RuntimeComponent.md)[]

Node and the base OS, with their end-of-life dates.
