[**@saflib/workflows-sdk**](../../index.md)

---

# drive/index.fakes

## Functions

| Function                                            | Description                                                                                                                                                                                                                                                                                                                                                                                        |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [fakeDriveHandlers](functions/fakeDriveHandlers.md) | MSW handlers standing in for the server's run driver. Each step goes through `POST /api/runs/:runId/advance` and Stop through `POST /api/runs/:runId/cancel`, so a test mocks those as before and gets the server's chaining rules on top: keep going on `success` in workflow/plan mode, and in plan mode start `nextPlanFile`'s run (through `POST /api/workflows/:id/runs`) when one is `done`. |
