[**@saflib/dev-site-vue**](../index.md)

---

# Variable: PACKAGE\_SIZE\_LOC\_BOUNDS

> `const` **PACKAGE\_SIZE\_LOC\_BOUNDS**: `object`

Inclusive upper bounds for S / M / L; anything above is XL.

## Type Declaration

### L

> `readonly` **L**: `25000`

< this → L (big but still one concern); ≥ → XL (split candidate).

### M

> `readonly` **M**: `8000`

< this → M (typical saflib package).

### S

> `readonly` **S**: `2000`

< this → S (focused lib / thin service slice).
