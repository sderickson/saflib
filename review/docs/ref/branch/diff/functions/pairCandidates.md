[**@saflib/review**](../../../index.md)

---

# Function: pairCandidates()

> **pairCandidates**(`before`, `after`): `object`

Pair by `primary` where unique on both sides, then by `fallback`.

## Parameters

| Parameter | Type                                                |
| --------- | --------------------------------------------------- |
| `before`  | [`Candidate`](../../side/interfaces/Candidate.md)[] |
| `after`   | [`Candidate`](../../side/interfaces/Candidate.md)[] |

## Returns

`object`

### added

> **added**: [`Candidate`](../../side/interfaces/Candidate.md)[]

### pairs

> **pairs**: \[[`Candidate`](../../side/interfaces/Candidate.md), [`Candidate`](../../side/interfaces/Candidate.md)\][]

### removed

> **removed**: [`Candidate`](../../side/interfaces/Candidate.md)[]
