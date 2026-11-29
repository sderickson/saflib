[**@saflib/vue**](../../index.md)

---

# Class: SafAppFixture\<T\>

## Type Parameters

| Type Parameter                    | Default type |
| --------------------------------- | ------------ |
| <a id="type-parameter-t"></a> `T` | `string`     |

## Constructors

### Constructor

> **new SafAppFixture**\<`T`\>(`page`): `SafAppFixture`\<`T`\>

#### Parameters

| Parameter | Type   |
| --------- | ------ |
| `page`    | `Page` |

#### Returns

`SafAppFixture`\<`T`\>

## Properties

### page

> `readonly` **page**: `Page`

## Methods

### assertEvent()

> **assertEvent**(`event`): `Promise`\<`void`\>

Assert that a product event was fired.

#### Parameters

| Parameter | Type | Description                 |
| --------- | ---- | --------------------------- |
| `event`   | `T`  | The event name to check for |

#### Returns

`Promise`\<`void`\>

---

### attachScreenshot()

> **attachScreenshot**(`options?`): `Promise`\<`void`\>

Attach a screenshot to the test report. Use throughout tests to create a visual record of the user journey for easier review.

#### Parameters

| Parameter  | Type                |
| ---------- | ------------------- |
| `options?` | `ScreenshotOptions` |

#### Returns

`Promise`\<`void`\>

---

### cleanScreenshots()

> **cleanScreenshots**(): `Promise`\<`void`\>

Clean up screenshots from the previous test run. Call this at the beginning of your test.

#### Returns

`Promise`\<`void`\>

---

### getByString()

> **getByString**(`stringThing`): `Locator`

Get an element by an ElementString. Use this as much as possible, as it really helps avoid spending a bunch of time debugging string matching issues.

#### Parameters

| Parameter     | Type            |
| ------------- | --------------- |
| `stringThing` | `ElementString` |

#### Returns

`Locator`

---

### getEvents()

> **getEvents**(): `Promise`\<`T`[]\>

Get all product events that have been fired.

#### Returns

`Promise`\<`T`[]\>

Array of event names

---

### step()

> **step**\<`T`\>(`title`, `fn`): `Promise`\<`T`\>

Execute a test step with automatic screenshot capture.
Wraps test.step and automatically attaches a screenshot after the step completes
(on both success and failure). On error, the screenshot is captured before
the error is rethrown with additional context.

#### Type Parameters

| Type Parameter                      |
| ----------------------------------- |
| <a id="type-parameter-t-1"></a> `T` |

#### Parameters

| Parameter | Type                   | Description                  |
| --------- | ---------------------- | ---------------------------- |
| `title`   | `string`               | The step title               |
| `fn`      | () => `Promise`\<`T`\> | The step function to execute |

#### Returns

`Promise`\<`T`\>

The result of the step function

---

### useTightAndroidViewport()

> **useTightAndroidViewport**(): `Promise`\<`void`\>

Set the viewport size to tight Android dimensions for mobile testing.

#### Returns

`Promise`\<`void`\>
