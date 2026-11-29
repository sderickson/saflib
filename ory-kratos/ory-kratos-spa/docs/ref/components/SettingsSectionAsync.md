**@saflib/ory-kratos-spa**

---

# SettingsSectionAsync

Source: `pages/settings/SettingsSectionAsync.vue`

## Props

| Name    | Type                  | Default | Required | Description                                                                                                                                                                                                                                                                                                 |
| ------- | --------------------- | ------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| section | SettingsTabQueryValue | —       | yes      | Account (or host) settings section to show. Maps to former settings `tab=` values (`profile` \| `email` \| `password` \| `totp` \| `webauthn` \| `sessions`), plus `mfa`, which shows TOTP and second-factor WebAuthn together. Profile and email both use the Kratos `profile` group with trait filtering. |

## Emits

| Name            | Payload | Description |
| --------------- | ------- | ----------- |
| totp-linked     | []      | —           |
| webauthn-linked | []      | —           |
