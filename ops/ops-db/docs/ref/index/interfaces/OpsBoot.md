[**@saflib/ops-db**](../../index.md)

---

# Interface: OpsBoot

One process start. Rows whose build or release differs from the previous
start for the same service are deploys (`new_build`); the rest are restarts.

## Properties

### build\_ref

> **build\_ref**: `string` \| `null`

From the image's `/etc/saf/build.json`; null outside built images.

---

### built\_at

> **built\_at**: `Date` \| `null`

---

### color

> **color**: `string` \| `null`

Blue-green color (`SAF_COLOR`), when set.

---

### commit\_root

> **commit\_root**: `string` \| `null`

---

### commit\_saflib

> **commit\_saflib**: `string` \| `null`

---

### dirty

> **dirty**: `boolean` \| `null`

---

### id

> **id**: `string`

---

### image

> **image**: `string` \| `null`

---

### input\_hash

> **input\_hash**: `string` \| `null`

---

### new\_build

> **new\_build**: `boolean`

True when the build or the release differs from the previous start.

---

### node\_version

> **node\_version**: `string`

---

### release\_assets\_hash

> **release\_assets\_hash**: `string` \| `null`

---

### release\_commit\_root

> **release\_commit\_root**: `string` \| `null`

---

### release\_commit\_saflib

> **release\_commit\_saflib**: `string` \| `null`

---

### released\_at

> **released\_at**: `Date` \| `null`

From the deploy's mounted release stamp (`/etc/saf/release/release.json`);
null when none is mounted. Changes on config-only deploys too.

---

### service\_name

> **service\_name**: `string`

---

### started\_at

> **started\_at**: `Date`
