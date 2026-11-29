[**@saflib/vue**](../../index.md)

---

# lib/strings

## Interfaces

| Interface                                  | Description                                                                                                                                 |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| [I18nMessages](interfaces/I18nMessages.md) | Generic interface for vue-i18n translation objects supported by SAF.                                                                        |
| [I18NObject](interfaces/I18NObject.md)     | Interface for flat vue-i18n objects, where each key is a string. Used most commonly for strings which are shared for a single HTML element. |

## Variables

| Variable                                                      | Description                                                                                                                                                                 |
| ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [makeReverseTComposable](variables/makeReverseTComposable.md) | Creates an alternative to Vue I18n's $t function, which takes the English text instead of a key. This is mainly so TypeScript enforces that keys are translated to strings. |
