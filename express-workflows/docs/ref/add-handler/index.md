[**@saflib/express-workflows**](../index.md)

---

# add-handler

## Variables

| Variable                                                                  | Description                                                                                                                                                                                                                                                                                                                                                     |
| ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [AddHandlerWorkflowDefinition](variables/AddHandlerWorkflowDefinition.md) | Adds a handler at `handlers/<group>/<op>.ts`, named after its route (when the spec beside the package has the group, the route must exist). With `upload`, a product http package gets a file store in `../common` (service/add-store) and the handler streams files to it; a library package, which has no store, gets a handler that reads each file's bytes. |

## References

### default

Renames and re-exports [AddHandlerWorkflowDefinition](variables/AddHandlerWorkflowDefinition.md)
