[**@saflib/new-workflows-cli**](../index.md)

---

# registry

## Variables

| Variable                                          | Description                                                                                                                                                                                      |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [registry](variables/registry.md)                 | Every saflib workflow in one list: what the CLI and the dev site serve, so a workflow added to its package's default export shows up in both.                                                    |
| [registryPackages](variables/registryPackages.md) | Every saflib workflow, grouped by the `*-workflows` package that defines it (each package's default export). `saf-workflow list` uses the grouping to show only the current package's workflows. |
