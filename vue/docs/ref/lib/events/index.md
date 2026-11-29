[**@saflib/vue**](../../index.md)

---

# lib/events

## Type Aliases

| Type Alias                                                     | Description                                                 |
| -------------------------------------------------------------- | ----------------------------------------------------------- |
| [ProductEventCommon](type-aliases/ProductEventCommon.md)       | Common fields for all product events.                       |
| [ProductEventConnector](type-aliases/ProductEventConnector.md) | -                                                           |
| [ProductEventListener](type-aliases/ProductEventListener.md)   | A function that receives product events as they're emitted. |

## Variables

| Variable                                                      | Description                                                                                                                                           |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| [commonEventLogger](variables/commonEventLogger.md)           | -                                                                                                                                                     |
| [events](variables/events.md)                                 | -                                                                                                                                                     |
| [getEvents](variables/getEvents.md)                           | -                                                                                                                                                     |
| [makeProductEventLogger](variables/makeProductEventLogger.md) | Create centralized object to emit and listen to product events. Provide a product event type to ensure type safety, produced as part of the API spec. |
| [pushEvent](variables/pushEvent.md)                           | -                                                                                                                                                     |
| [useClientCommon](variables/useClientCommon.md)               | Get the common context for a product event.                                                                                                           |

## Functions

| Function                                                                            | Description                                                                                                                                                                                                      |
| ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [registerProductEventConnector](functions/registerProductEventConnector.md)         | Register an optional sink for [commonEventLogger](variables/commonEventLogger.md) (PostHog init, dev backend ring buffer, etc.). Connectors run after built-in globals (gtag, posthog global, test-mode cookie). |
| [setProductEventsForwardedToServer](functions/setProductEventsForwardedToServer.md) | Product events reach the analytics vendor through the product's API; don't also send them from the browser.                                                                                                      |
