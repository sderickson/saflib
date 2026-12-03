[**@saflib/analytics-sdk**](../../../../index.md)

---

# Function: recordProductEvent()

> **recordProductEvent**(`body`): `Promise`\<`void`\>

Send a browser product event to the product's API (`POST /product-events`).

## Parameters

| Parameter                       | Type                                                                                                                                                                                 | Description                                                     |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------- |
| `body`                          | \{ `product_event`: \{ `client?`: `string`; `component?`: `string`; `context?`: \{\[`key`: `string`\]: `unknown`; \}; `event`: `string`; `org?`: `string`; `view?`: `string`; \}; \} | -                                                               |
| `body.product_event`            | \{ `client?`: `string`; `component?`: `string`; `context?`: \{\[`key`: `string`\]: `unknown`; \}; `event`: `string`; `org?`: `string`; `view?`: `string`; \}                         | -                                                               |
| `body.product_event.client?`    | `string`                                                                                                                                                                             | -                                                               |
| `body.product_event.component?` | `string`                                                                                                                                                                             | -                                                               |
| `body.product_event.context?`   | \{\[`key`: `string`\]: `unknown`; \}                                                                                                                                                 | **Description** The event's properties (at most ~2 KB as JSON). |
| `body.product_event.event`      | `string`                                                                                                                                                                             | -                                                               |
| `body.product_event.org?`       | `string`                                                                                                                                                                             | -                                                               |
| `body.product_event.view?`      | `string`                                                                                                                                                                             | -                                                               |

## Returns

`Promise`\<`void`\>
