[**@saflib/ops-db**](../../index.md)

---

# Interface: OpsSecurityScanEntity

One report of one security scan of one target (a host, an image, a VM),
posted by a runner through `POST /ops/security-scans`. The latest report
per kind and target is the current state; older ones are history.

## Properties

### commit

> **commit**: `string` \| `null`

The commit the scanned build came from, when known.

---

### findings

> **findings**: `object`[]

The findings, capped by the reporter; `summary` counts them all.

#### detail?

> `optional` **detail?**: `string`

##### Description

More about the finding, such as the installed and fixed versions.

##### Example

```ts
Installed 3.0.13, fixed in 3.0.14
```

#### effect?

> `optional` **effect?**: `"warn"` \| `"fail"`

##### Description

What this finding did to the scan's verdict, as the reporter judged it: `fail`, `warn`, or absent for none. The verdict is the worst effect, so acknowledging every finding with an effect clears the scan.

##### Example

```ts
fail
@enum {string}
```

#### fixable?

> `optional` **fixable?**: `boolean`

##### Description

Whether a fix is available, when the tool says.

##### Example

```ts
true;
```

#### location?

> `optional` **location?**: `string`

##### Description

Where it was found (a package, a port, a URL).

##### Example

```ts
libssl3;
```

#### rule?

> `optional` **rule?**: `string`

##### Description

The tool's id for this kind of finding (a CVE, a ZAP alert id, a testssl check, a test's name), so the same finding can be followed across runs.

##### Example

```ts
CVE - 2026 - 1234;
```

#### severity

> **severity**: `"critical"` \| `"high"` \| `"medium"` \| `"low"` \| `"info"`

##### Description

The tool's severity, mapped onto one scale.

##### Example

```ts
high
@enum {string}
```

#### title

> **title**: `string`

##### Description

One line saying what was found.

##### Example

```ts
openssl: buffer overread in X.509 name checks
```

---

### id

> **id**: `string`

---

### image

> **image**: `string` \| `null`

For image scans, the image as scanned, with its tag. `target` is the
image without it, so a version bump reports into the same scan.

---

### image\_digest

> **image\_digest**: `string` \| `null`

The scanned image's digest, for image scans.

---

### kind

> **kind**: `"zap"` \| `"testssl"` \| `"nmap"` \| `"trivy"` \| `"canary"`

---

### ran\_at

> **ran\_at**: `Date`

When the scan ran, per the runner. Staleness is judged from this.

---

### received\_at

> **received\_at**: `Date`

When the report arrived.

---

### report\_url

> **report\_url**: `string` \| `null`

A link to the tool's full report, if the runner keeps one.

---

### reported\_by

> **reported\_by**: `string`

The ops token that posted it.

---

### status

> **status**: `"pass"` \| `"warn"` \| `"fail"`

---

### summary

> **summary**: `object`

#### critical

> **critical**: `number`

##### Example

```ts
0;
```

#### high

> **high**: `number`

##### Example

```ts
2;
```

#### info

> **info**: `number`

##### Example

```ts
3;
```

#### low

> **low**: `number`

##### Example

```ts
11;
```

#### medium

> **medium**: `number`

##### Example

```ts
5;
```

---

### target

> **target**: `string`

What was scanned: a host, an image or a VM.
