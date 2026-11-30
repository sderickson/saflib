[**@saflib/ops-db**](../../../index.md)

---

# queries/ops-alerts/alerts

## Interfaces

| Interface                                          | Description                                               |
| -------------------------------------------------- | --------------------------------------------------------- |
| [IncomingAlert](interfaces/IncomingAlert.md)       | One alert as Alertmanager's webhook (version 4) sends it. |
| [ListAlertsParams](interfaces/ListAlertsParams.md) | -                                                         |

## Type Aliases

| Type Alias                                               | Description |
| -------------------------------------------------------- | ----------- |
| [AckAlertResult](type-aliases/AckAlertResult.md)         | -           |
| [ResolveAlertResult](type-aliases/ResolveAlertResult.md) | -           |

## Variables

| Variable                                                | Description                                                                                                                                                                                                                                                     |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [ackAlert](variables/ackAlert.md)                       | -                                                                                                                                                                                                                                                               |
| [listAlerts](variables/listAlerts.md)                   | -                                                                                                                                                                                                                                                               |
| [pruneResolvedAlerts](variables/pruneResolvedAlerts.md) | Delete resolved alerts that ended before `before`.                                                                                                                                                                                                              |
| [resolveAlert](variables/resolveAlert.md)               | Mark an alert resolved by hand, for one Alertmanager will never resolve (e.g. its host is gone). If it is in fact still firing, the next webhook delivery sets it firing again. Resolving an already-resolved alert changes nothing.                            |
| [upsertAlerts](variables/upsertAlerts.md)               | Record alerts from one webhook delivery. A fingerprint seen before updates its row; if it starts firing again (new `startsAt`), the ack is cleared. A delivery always wins over a manual resolve: if Alertmanager still says firing, the alert is firing again. |
