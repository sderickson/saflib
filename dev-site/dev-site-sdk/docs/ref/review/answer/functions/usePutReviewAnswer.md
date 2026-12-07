[**@saflib/dev-site-sdk**](../../../index.md)

---

# Function: usePutReviewAnswer()

> **usePutReviewAnswer**(`subdomain`): `UseMutationReturnType`\<\{ `question`: \{ `answer`: \{ `answered_at`: `string`; `choice`: `string` \| `null`; `text`: `string` \| `null`; \} \| `null`; `context`: `string`; `current_text`: `string` \| `null`; `id`: `string`; `options`: `object`[]; `prompt`: `string`; `status`: `"changed"` \| `"unanswered"` \| `"settled"` \| `"waiting"`; \}; \}, `TanstackError`, \{ `base?`: `string`; `bundle`: `string`; `choice`: `string` \| `null`; `head?`: `string`; `question`: `string`; `repo?`: `string`; `text`: `string` \| `null`; \}, `unknown`, `MutationResult`\<\{ `question`: \{ `answer`: \{ `answered_at`: `string`; `choice`: `string` \| `null`; `text`: `string` \| `null`; \} \| `null`; `context`: `string`; `current_text`: `string` \| `null`; `id`: `string`; `options`: `object`[]; `prompt`: `string`; `status`: `"changed"` \| `"unanswered"` \| `"settled"` \| `"waiting"`; \}; \}, `TanstackError`, \{ `base?`: `string`; `bundle`: `string`; `choice`: `string` \| `null`; `head?`: `string`; `question`: `string`; `repo?`: `string`; `text`: `string` \| `null`; \}, `unknown`\>\>

Save (or, with neither choice nor text, clear) the reviewer's answer to a
question in the narrative, then refresh the narrative.

## Parameters

| Parameter   | Type     |
| ----------- | -------- |
| `subdomain` | `string` |

## Returns

`UseMutationReturnType`\<\{ `question`: \{ `answer`: \{ `answered_at`: `string`; `choice`: `string` \| `null`; `text`: `string` \| `null`; \} \| `null`; `context`: `string`; `current_text`: `string` \| `null`; `id`: `string`; `options`: `object`[]; `prompt`: `string`; `status`: `"changed"` \| `"unanswered"` \| `"settled"` \| `"waiting"`; \}; \}, `TanstackError`, \{ `base?`: `string`; `bundle`: `string`; `choice`: `string` \| `null`; `head?`: `string`; `question`: `string`; `repo?`: `string`; `text`: `string` \| `null`; \}, `unknown`, `MutationResult`\<\{ `question`: \{ `answer`: \{ `answered_at`: `string`; `choice`: `string` \| `null`; `text`: `string` \| `null`; \} \| `null`; `context`: `string`; `current_text`: `string` \| `null`; `id`: `string`; `options`: `object`[]; `prompt`: `string`; `status`: `"changed"` \| `"unanswered"` \| `"settled"` \| `"waiting"`; \}; \}, `TanstackError`, \{ `base?`: `string`; `bundle`: `string`; `choice`: `string` \| `null`; `head?`: `string`; `question`: `string`; `repo?`: `string`; `text`: `string` \| `null`; \}, `unknown`\>\>
