[**@saflib/new-workflows-cli**](../../index.md)

---

# Variable: registryPackages

> `const` **registryPackages**: [`WorkflowPackage`](../../index/interfaces/WorkflowPackage.md)[]

Every saflib workflow, grouped by the `*-workflows` package that defines
it (each package's default export). `saf-workflow list` uses the grouping
to show only the current package's workflows.
