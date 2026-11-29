[**@saflib/review**](../../../index.md)

---

# Function: detectMoves()

> **detectMoves**(`items`): `void`

A removal in one package and an addition in another of the same thing is
a move: first exact matches, then same kind and name with a changed
contract (`changed` says what). Only unambiguous pairs (one of each).
Both items become `moved`, pointing at each other's package.

## Parameters

| Parameter | Type                                                   |
| --------- | ------------------------------------------------------ |
| `items`   | [`ReviewItem`](../../types/interfaces/ReviewItem.md)[] |

## Returns

`void`
