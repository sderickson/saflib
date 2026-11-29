[**@saflib/review**](../../index.md)

---

# packages/package-graph

## Interfaces

| Interface                                          | Description |
| -------------------------------------------------- | ----------- |
| [PackageGraph](interfaces/PackageGraph.md)         | -           |
| [PackageGraphEdge](interfaces/PackageGraphEdge.md) | -           |
| [PackageGraphNode](interfaces/PackageGraphNode.md) | -           |

## Functions

| Function                                              | Description                                                                                                                                    |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| [buildPackageGraph](functions/buildPackageGraph.md)   | Build the graph from manifests already loaded for `hash`.                                                                                      |
| [loadPackageGraph](functions/loadPackageGraph.md)     | -                                                                                                                                              |
| [productRootOf](functions/productRootOf.md)           | A package's product root: the nearest enclosing one (not the package's own directory).                                                         |
| [productRootsInTree](functions/productRootsInTree.md) | Product roots in a tree, the way `saf-imports boundaries` finds them: a directory with a `service/` folder of packages (not itself a package). |
