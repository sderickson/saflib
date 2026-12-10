[**@saflib/base-clients-common**](../../index.md)

---

# Class: BaseFixture

Unified Base fixture that extends SafAppFixture.
This is the main fixture to use in Base E2E tests.

## Extends

- `SafAppFixture`

## Constructors

### Constructor

> **new BaseFixture**(`page`): `BaseFixture`

#### Parameters

| Parameter | Type   |
| --------- | ------ |
| `page`    | `Page` |

#### Returns

`BaseFixture`

#### Overrides

`SafAppFixture.constructor`

## Properties

### page

> `readonly` **page**: `Page`

#### Inherited from

`SafAppFixture.page`

## Methods

### assertEvent()

> **assertEvent**(`event`): `Promise`\<`void`\>

Assert that a product event was fired.

#### Parameters

| Parameter | Type     | Description                 |
| --------- | -------- | --------------------------- |
| `event`   | `string` | The event name to check for |

#### Returns

`Promise`\<`void`\>

#### Inherited from

`SafAppFixture.assertEvent`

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

#### Inherited from

`SafAppFixture.attachScreenshot`

---

### cleanScreenshots()

> **cleanScreenshots**(): `Promise`\<`void`\>

Clean up screenshots from the previous test run. Call this at the beginning of your test.

#### Returns

`Promise`\<`void`\>

#### Inherited from

`SafAppFixture.cleanScreenshots`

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

#### Inherited from

`SafAppFixture.getByString`

---

### getEvents()

> **getEvents**(): `Promise`\<`string`[]\>

Get all product events that have been fired.

#### Returns

`Promise`\<`string`[]\>

Array of event names

#### Inherited from

`SafAppFixture.getEvents`

---

### step()

> **step**\<`T`\>(`title`, `fn`): `Promise`\<`T`\>

Execute a test step with automatic screenshot capture.
Wraps test.step and automatically attaches a screenshot after the step completes
(on both success and failure). On error, the screenshot is captured before
the error is rethrown with additional context.

#### Type Parameters

| Type Parameter                    |
| --------------------------------- |
| <a id="type-parameter-t"></a> `T` |

#### Parameters

| Parameter | Type                   | Description                  |
| --------- | ---------------------- | ---------------------------- |
| `title`   | `string`               | The step title               |
| `fn`      | () => `Promise`\<`T`\> | The step function to execute |

#### Returns

`Promise`\<`T`\>

The result of the step function

#### Inherited from

`SafAppFixture.step`

---

### useTightAndroidViewport()

> **useTightAndroidViewport**(): `Promise`\<`void`\>

Set the viewport size to tight Android dimensions for mobile testing.

#### Returns

`Promise`\<`void`\>

#### Inherited from

`SafAppFixture.useTightAndroidViewport`
