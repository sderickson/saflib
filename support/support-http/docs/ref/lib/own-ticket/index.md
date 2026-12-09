[**@saflib/support-http**](../../index.md)

---

# lib/own-ticket

## Functions

| Function                                    | Description                                                                                                                             |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| [currentUserId](functions/currentUserId.md) | The signed-in user's id, or 401. Every `/support/*` route needs a session, so this only fails if the route's security is misconfigured. |
| [getOwnTicket](functions/getOwnTicket.md)   | The ticket if it's the signed-in user's; 404 otherwise, so ids don't leak.                                                              |
| [hitWriteLimit](functions/hitWriteLimit.md) | Count one ticket or reply against the user's hourly limit; 429 when over.                                                               |
