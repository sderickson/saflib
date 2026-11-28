**@saflib/vue**

---

# PackageRouteCard

Source: `components/PackageRouteCard.vue`

## Props

| Name          | Type                           | Default | Required | Description                                                                  |
| ------------- | ------------------------------ | ------- | -------- | ---------------------------------------------------------------------------- |
| operation     | RouteCardOperation             | —       | yes      | —                                                                            |
| routeRepoPath | string                         | —       | yes      | Repo-relative path for the route YAML (spec package–prefixed).               |
| openFile      | (repo_path: string) =&gt; void | —       | yes      | —                                                                            |
| throughFiles  | boolean \| undefined           | —       | no       | Vue loader cards: keep header through file links, omit tests/importers/jobs. |
