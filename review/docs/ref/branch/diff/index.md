[**@saflib/review**](../../index.md)

---

# branch/diff

## Functions

| Function                                      | Description                                                                                                                                                                                                                                                                     |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [detectMoves](functions/detectMoves.md)       | A removal in one package and an addition in another of the same thing is a move: first exact matches, then same kind and name with a changed contract (`changed` says what). Only unambiguous pairs (one of each). Both items become `moved`, pointing at each other's package. |
| [diffPackage](functions/diffPackage.md)       | Items for one package that exists at both, either or one commit.                                                                                                                                                                                                                |
| [pairCandidates](functions/pairCandidates.md) | Pair by `primary` where unique on both sides, then by `fallback`.                                                                                                                                                                                                               |
