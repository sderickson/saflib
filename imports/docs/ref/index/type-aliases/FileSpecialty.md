[**@saflib/imports**](../../index.md)

---

# Type Alias: FileSpecialty

> **FileSpecialty** = \{ `exports`: [`FileExportFact`](../interfaces/FileExportFact.md)[]; `imports`: [`FileImportFact`](../interfaces/FileImportFact.md)[]; `kind`: `"source"`; `localExportUsages?`: `string`[]; `reExports?`: [`FileReExportFact`](../interfaces/FileReExportFact.md)[]; \} \| \{ `exports`: [`FileExportFact`](../interfaces/FileExportFact.md)[]; `imports`: [`FileImportFact`](../interfaces/FileImportFact.md)[]; `kind`: `"test"`; `localExportUsages?`: `string`[]; `reExports?`: [`FileReExportFact`](../interfaces/FileReExportFact.md)[]; `testCases`: [`FileTestCaseFact`](../interfaces/FileTestCaseFact.md)[]; \} \| \{ `exports`: [`FileExportFact`](../interfaces/FileExportFact.md)[]; `imports`: [`FileImportFact`](../interfaces/FileImportFact.md)[]; `kind`: `"sql-table"`; `localExportUsages?`: `string`[]; `reExports?`: [`FileReExportFact`](../interfaces/FileReExportFact.md)[]; `tables`: [`FileTableFact`](../interfaces/FileTableFact.md)[]; \}

Discriminated specialty for one file. `exports` and `imports` are on every
kind; kind-only props are `testCases` (test) and `tables` (sql-table).
`localExportUsages` is optional for older blob_facts rows (pre analyzer v8).

## Union Members

### Type Literal

\{ `exports`: [`FileExportFact`](../interfaces/FileExportFact.md)[]; `imports`: [`FileImportFact`](../interfaces/FileImportFact.md)[]; `kind`: `"source"`; `localExportUsages?`: `string`[]; `reExports?`: [`FileReExportFact`](../interfaces/FileReExportFact.md)[]; \}

#### exports

> **exports**: [`FileExportFact`](../interfaces/FileExportFact.md)[]

#### imports

> **imports**: [`FileImportFact`](../interfaces/FileImportFact.md)[]

#### kind

> **kind**: `"source"`

#### localExportUsages?

> `optional` **localExportUsages?**: `string`[]

Export names referenced as values elsewhere in this file.

#### reExports?

> `optional` **reExports?**: [`FileReExportFact`](../interfaces/FileReExportFact.md)[]

---

### Type Literal

\{ `exports`: [`FileExportFact`](../interfaces/FileExportFact.md)[]; `imports`: [`FileImportFact`](../interfaces/FileImportFact.md)[]; `kind`: `"test"`; `localExportUsages?`: `string`[]; `reExports?`: [`FileReExportFact`](../interfaces/FileReExportFact.md)[]; `testCases`: [`FileTestCaseFact`](../interfaces/FileTestCaseFact.md)[]; \}

---

### Type Literal

\{ `exports`: [`FileExportFact`](../interfaces/FileExportFact.md)[]; `imports`: [`FileImportFact`](../interfaces/FileImportFact.md)[]; `kind`: `"sql-table"`; `localExportUsages?`: `string`[]; `reExports?`: [`FileReExportFact`](../interfaces/FileReExportFact.md)[]; `tables`: [`FileTableFact`](../interfaces/FileTableFact.md)[]; \}
