[**@saflib/ops-db**](../../../../index.md)

---

# Variable: upsertAlerts

> `const` **upsertAlerts**: (`dbKey`, `alerts`, `now`) => `Promise`\<`ReturnsError`\<`number`, `never`\>\>

Record alerts from one webhook delivery. A fingerprint seen before updates
its row; if it starts firing again (new `startsAt`), the ack is cleared.
A delivery always wins over a manual resolve: if Alertmanager still says
firing, the alert is firing again.

## Parameters

| Parameter | Type                                                |
| --------- | --------------------------------------------------- |
| `dbKey`   | `symbol`                                            |
| `alerts`  | [`IncomingAlert`](../interfaces/IncomingAlert.md)[] |
| `now?`    | `Date`                                              |

## Returns

`Promise`\<`ReturnsError`\<`number`, `never`\>\>
