[**@saflib/ory-kratos-vue**](../index.md)

---

# index

## Type Aliases

| Type Alias                             | Description |
| -------------------------------------- | ----------- |
| [ActorKind](type-aliases/ActorKind.md) | -           |

## Variables

| Variable                               | Description |
| -------------------------------------- | ----------- |
| [ActorChip](variables/ActorChip.md)    | -           |
| [user\_ref](variables/user_ref.md)     | -           |
| [UserPicker](variables/UserPicker.md)  | -           |
| [UserRef](variables/UserRef.md)        | -           |
| [users\_page](variables/users_page.md) | -           |
| [UsersAsync](variables/UsersAsync.md)  | -           |

## Functions

| Function                                                                | Description                                                                                                                        |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| [configureOryKratosVue](functions/configureOryKratosVue.md)             | Point identity lookups at the product's API host (default `api`).                                                                  |
| [resetIdentityLoaderForTests](functions/resetIdentityLoaderForTests.md) | Test-only: forget the batcher so a new client/mock server is used.                                                                 |
| [useGetIdentityAdmin](functions/useGetIdentityAdmin.md)                 | One identity for the Users detail panel.                                                                                           |
| [useIdentity](functions/useIdentity.md)                                 | The identity for a user id, looked up in batches and cached per id. `identity` is `null` once loaded when no such identity exists. |
| [useListIdentities](functions/useListIdentities.md)                     | Users page list: search results a page at a time. Primes the per-id cache.                                                         |

## References

### configureUserLinks

Re-exports [configureUserLinks](../lib/user-links/functions/configureUserLinks.md)

---

### configureUsersPage

Re-exports [configureUsersPage](../lib/users-page/functions/configureUsersPage.md)

---

### createIdentityBatcher

Re-exports [createIdentityBatcher](../lib/identity-batcher/functions/createIdentityBatcher.md)

---

### formatRelative

Re-exports [formatRelative](../lib/users-page/functions/formatRelative.md)

---

### initialsFor

Re-exports [initialsFor](../lib/initials/functions/initialsFor.md)

---

### isKratosId

Re-exports [isKratosId](../lib/identity-batcher/variables/isKratosId.md)

---

### UserLinks

Re-exports [UserLinks](../lib/user-links/interfaces/UserLinks.md)

---

### UserPageLink

Re-exports [UserPageLink](../lib/users-page/interfaces/UserPageLink.md)

---

### UsersPageConfig

Re-exports [UsersPageConfig](../lib/users-page/interfaces/UsersPageConfig.md)
