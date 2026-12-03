[**@saflib/sdk-workflows**](../index.md)

---

# add-component

## Variables

| Variable                                                                      | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [AddComponentWorkflowDefinition](variables/AddComponentWorkflowDefinition.md) | Ported from `sdk/workflows/add-component.ts`. Two simplifications vs the old file (both already established patterns elsewhere in this port): - The old `input.runMode === "checklist"` branch (fakes a package name so checklist previews don't need a real `package.json`) is dropped; the new engine's `context()` builder doesn't receive the run mode, and `parsePackageName`'s existing `silentError: true` already covers "don't throw when there's nothing real to validate against". - The second `update` step's old `validate` hook (re-prompt if the generated test file exceeds 300 lines) has no equivalent — the new engine's steps have no post-hoc validation/re-prompt option, just input/run. Dropped; the prompt text's own "keep it short" guidance remains. |

## References

### default

Renames and re-exports [AddComponentWorkflowDefinition](variables/AddComponentWorkflowDefinition.md)
