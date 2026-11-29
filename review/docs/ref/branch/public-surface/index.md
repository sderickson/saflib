[**@saflib/review**](../../index.md)

---

# branch/public-surface

## Interfaces

| Interface                                          | Description                                                                                                                                                                                                                 |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [PublicSurface](interfaces/PublicSurface.md)       | -                                                                                                                                                                                                                           |
| [PublicSymbol](interfaces/PublicSymbol.md)         | -                                                                                                                                                                                                                           |
| [SurfaceFileFacts](interfaces/SurfaceFileFacts.md) | A package's public surface: the symbols other packages can import through its `package.json` entry points, found by following re-exports from each entry file. Pure: works from the per-file facts the scan already stores. |

## Functions

| Function                                                  | Description                                                                                                |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| [packageEntries](functions/packageEntries.md)             | Entry files from `exports` (wildcards expanded against the package's files), else `main`, else `index.ts`. |
| [reExportedNames](functions/reExportedNames.md)           | Names a file re-exports as pointers (`export { x } from`), which aren't declarations.                      |
| [resolvePublicSurface](functions/resolvePublicSurface.md) | -                                                                                                          |
| [resolveRelative](functions/resolveRelative.md)           | Resolve a relative specifier to a file in the package (`.js` written for `.ts`, `/index.ts`).              |
