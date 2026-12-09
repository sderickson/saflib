[**@saflib/support-http**](../../index.md)

---

# lib/notifier

## Interfaces

| Interface                                        | Description                                                                                                                                                                                             |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [SupportNotifier](interfaces/SupportNotifier.md) | Tells people about ticket activity, by email or otherwise. Every message is a link back to the site, never the text. The base product implements it with its email service; omit it and nobody is told. |

## Functions

| Function                                  | Description                                                                                                                                    |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| [notifySafely](functions/notifySafely.md) | Run a notification without letting it fail the request: the change it's about has already happened, so a failed email is logged, not returned. |
