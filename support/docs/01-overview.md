# Support tickets

Signed-in users file support requests from inside the app and follow them
there; staff answer from admin; agents read tickets and draft replies through
the ops API. Email only notifies, with a link back to the site.

| Package | Role |
| --- | --- |
| [`@saflib/support-db`](../support-db/docs/01-overview.md) | Tickets, messages, context, drafts and staff notes |
| `@saflib/support-spec` | OpenAPI contract for the user routes (`/support/*`) |
| [`@saflib/support-sdk`](../support-sdk/docs/01-overview.md) | TanStack Query hooks for those routes |
| [`@saflib/support-http`](../support-http/docs/01-overview.md) | Handlers, rate limits, audit map entries |

Being built in phases; see [`plans/support-tickets.md`](../../plans/support-tickets.md)
for what's done and what's next.
