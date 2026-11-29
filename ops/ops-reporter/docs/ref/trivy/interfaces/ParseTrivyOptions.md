[**@saflib/ops-reporter**](../../index.md)

---

# Interface: ParseTrivyOptions

Options for `parseTrivy`.

## Properties

### strict?

> `optional` **strict?**: `boolean`

The product's own image (default): a fixable high or critical finding
fails, an unfixable one warns. Off for vendor images, where high and
critical findings only warn.
