[**@saflib/product-workflows**](../index.md)

---

# index

## Variables

| Variable                                                                    | Description                                                                                                                                                                                                                                                                                         |
| --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [default](variables/default.md)                                             | -                                                                                                                                                                                                                                                                                                   |
| [InitProductWorkflowDefinition](variables/InitProductWorkflowDefinition.md) | Creates a product from the golden templates: `base/product` becomes `<name>/` (including its own deploy, `<name>/deploy`), and for a repo's first product, `base/platform` becomes the shared platform deploy (`deploy/`: edge Caddy + Kratos) and the repo scaffold (CI, root configs) is applied. |
