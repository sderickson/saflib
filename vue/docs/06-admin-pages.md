# Admin pages

Admin pages share one look so a library's pages sit naturally beside the
product's. Build them from these pieces rather than styling from scratch; the
[reference](./ref/components/index.md) has each one's props and slots.

## The pieces

- [`AdminScope`](./ref/components/AdminScope.md): the admin app wraps its
  content in it once. It sets the look (cream page, white bordered panels,
  outlined inputs, compact tables), so pages don't restyle Vuetify themselves.
- [`ContentWidth`](./ref/components/ContentWidth.md) around the page, then
  [`AdminPageTitle`](./ref/components/AdminPageTitle.md) for its heading.
  Inside a tabbed sidebar section the section shows the title, so
  `AdminPageTitle` renders nothing there.
- [`AdminToolbar`](./ref/components/AdminToolbar.md) above a list: search in
  the main slot, icon actions on the right, other filters in its `filters`
  slot. Small mutually exclusive filters (a status) can be a compact
  `v-btn-toggle variant="text"` in the main slot.
- [`AdminPanel`](./ref/components/AdminPanel.md) for every block of content:
  tables go in as they are; set `padded` for forms, prose and detail lists.
  The `title` and `actions` slots take a heading with chips, or buttons on
  the right.
- [`AdminDetails`](./ref/components/AdminDetails.md) for label/value facts
  (a record's id, owner, dates): `<dt>`/`<dd>` pairs in its slot, labels in a
  muted column. `dense` for facts inside a table row or card, `center` when
  values are controls.
- [`AdminSubTabs`](./ref/components/AdminSubTabs.md) for a page's own tabs
  (Open / Resolved); inside a section they join the section's tab row.

## Detail pages

A record's page: a back button, then the title row (`AdminPageTitle`, status
chips, and the main actions at its right), then two columns: the record's
content (a thread, a log, a form) in `md="8"` panels and its facts in an
`md="4"` `AdminPanel` holding `AdminDetails`. Users' detail panel and the
support ticket page follow this.

Use small tonal or label chips for status, `UserRef` (from
`@saflib/ory-kratos-vue`) for people, and `ShortId` for ids. An icon the page
uses goes in the library's `mdi-icons.ts`; tests fail on one that isn't
(see [Testing](./04-testing.md#icons)).
