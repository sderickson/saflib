**@saflib/ory-kratos-vue**

---

# Components

## Components

| Component                   | Description                                                                                                                                                                                                                                                                                                                                                                                                       |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [ActorChip](ActorChip.md)   | Who did something when it wasn't a person: a cron job, an ops token, a webhook, a background job or the system itself. A square icon and a label, sized to sit where a `UserRef` would (actor columns in the audit log, jobs and cron runs), so a machine is never mistaken for a person. Use `iconOnly` in narrow columns.                                                                                       |
| [UserPicker](UserPicker.md) | Pick a user by name, email or id: the same search as the Users page, a page of matches as you type, each shown as a `UserRef`. `v-model` is the user's id (or null). Use it for "filter by user" on admin pages (the audit log and jobs use it).                                                                                                                                                                  |
| [UserRef](UserRef.md)       | A person, from their Kratos identity id: a tinted avatar with initials and their name (or email), and a hover card with their details and links to their pages (set once with `configureUserLinks`). Use it anywhere an admin page would show a user id. Lookups are batched, so a table of them makes one request; ids that can't be a person (like `system`) show as a short id, and deleted identities say so. |

## Pages

| Component                   | Description                                                                                                                                                                  |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [UsersAsync](UsersAsync.md) | The admin Users page: everyone with an account, searchable by name, email or id, with site admins pinned to the top; open one for their details and links to their activity. |
