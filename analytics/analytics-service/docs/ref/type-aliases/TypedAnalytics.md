[**@saflib/analytics-service**](../index.md)

---

# Type Alias: TypedAnalytics\<E\>

> **TypedAnalytics**\<`E`\> = `Pick`\<[`AnalyticsService`](../interfaces/AnalyticsService.md), `"identify"` \| `"shutdown"`\> & `object`

## Type Parameters

| Type Parameter                                                                            |
| ----------------------------------------------------------------------------------------- |
| <a id="type-parameter-e"></a> `E` _extends_ [`CommonEvent`](../interfaces/CommonEvent.md) |

## Type Declaration

### capture

> **capture**: (`event`) => `void`

#### Parameters

| Parameter | Type |
| --------- | ---- |
| `event`   | `E`  |

#### Returns

`void`
