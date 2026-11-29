[**@saflib/ops-db**](../../../index.md)

---

# queries/ops-security-scans/prune-security-scans

## Variables

| Variable                                              | Description                                                                                                                                                                                                |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [pruneSecurityScans](variables/pruneSecurityScans.md) | Delete reports that ran before `before`, except each kind and target's latest: a scan that stopped reporting keeps its last result, so it still shows (and reads as stale). Returns how many were deleted. |
