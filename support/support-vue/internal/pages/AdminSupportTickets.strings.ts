export const admin_support_tickets = {
  /** Browser tab title (set by the Async component via useAsyncPageDocumentTitle). */
  documentTitle: "Support",
  title: "Support",
  filters_label: "Filters",
  status_label: "Status",
  assignee_label: "Assignee",
  statuses: {
    open: "Waiting on staff",
    waiting_on_user: "Waiting on user",
    closed: "Closed",
    all: "All",
  },
  assignees: {
    anyone: "Anyone",
    mine: "Assigned to me",
    unassigned: "Unassigned",
  },
  columns: {
    id: "ID",
    subject: "Subject",
    user: "From",
    status: "Status",
    work: "Work",
    assignee: "Assignee",
    drafts: "Drafts",
    updated: "Updated",
  },
  nobody: "Nobody",
  empty: "No tickets match.",
  drafts_waiting: "{count} to review",
};
