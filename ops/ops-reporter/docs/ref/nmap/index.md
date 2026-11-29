[**@saflib/ops-reporter**](../index.md)

---

# nmap

## Interfaces

| Interface                                          | Description              |
| -------------------------------------------------- | ------------------------ |
| [ParseNmapOptions](interfaces/ParseNmapOptions.md) | Options for `parseNmap`. |

## Functions

| Function                            | Description                                                                                                                                                                                                |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [parseNmap](functions/parseNmap.md) | Parses `nmap -oX` output into findings and a status. Each open port is a finding: `info` when allowed, `high` (and the scan fails) when not. A host that wasn't up warns, since nothing about it was seen. |
