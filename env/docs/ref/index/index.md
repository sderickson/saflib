[**@saflib/env**](../index.md)

---

# index

## Functions

| Function                                                                                        | Description                                                                                                                                                                                                    |
| ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [assertDevelopmentObservabilityAvailable](functions/assertDevelopmentObservabilityAvailable.md) | Belt-and-suspenders guard for dev-only observability handlers. Routers should only be mounted in development; if this throws outside dev, treat it as a server misconfiguration (not a client-facing 403).     |
| [isDevelopmentDeployment](functions/isDevelopmentDeployment.md)                                 | Whether the deployment is local development (`DEPLOYMENT_NAME=development`).                                                                                                                                   |
| [validateEnv](functions/validateEnv.md)                                                         | Given `process.env` and a schema, validate the environment variables. Throws an error if the environment variables are invalid. Run this when your service starts to ensure `typedEnv` conforms to the schema. |

## References

### EnvEnvSchema

Re-exports [EnvEnvSchema](../env/interfaces/EnvEnvSchema.md)

---

### typedEnv

Re-exports [typedEnv](../env/variables/typedEnv.md)
