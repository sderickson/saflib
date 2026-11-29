[**@saflib/openapi**](../index.md)

---

# external-components

## Variables

| Variable                                                          | Description                                                                                                                                    |
| ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| [EXTERNAL\_COMPONENTS\_KEY](variables/EXTERNAL_COMPONENTS_KEY.md) | Spec bundles omit components that another package defines identically and list them under this key, as `{ componentName: owningPackageName }`. |

## Functions

| Function                                                        | Description                                                                                                                                                              |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [mergeExternalComponents](functions/mergeExternalComponents.md) | Restores components a bundle omitted, taking each from the complete document of the package that owns it. The result is the full document the bundle was generated from. |
