# Environment Variables

This package uses environment variables. The schema for these variables is as follows:

| Variable          | Description                                                                                                                                                     | Type   | Required |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | -------- |
| OPS_NOTIFY_EMAILS | Comma-separated emails that get the ops notifier's alert and new-issue emails. Unset or empty: every site admin (ADMIN_EMAILS). Doesn't change who is an admin. | string |          |
