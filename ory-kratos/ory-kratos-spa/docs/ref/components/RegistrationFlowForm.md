**@saflib/ory-kratos-spa**

---

# RegistrationFlowForm

Source: `pages/registration/RegistrationFlowForm.vue`

## Props

| Name              | Type                                                         | Default | Required | Description |
| ----------------- | ------------------------------------------------------------ | ------- | -------- | ----------- |
| flow              | RegistrationFlow                                             | —       | yes      | —           |
| beforeSubmit      | UseRegistrationFlowOptions["beforeSubmit"] \| undefined      | —       | no       | —           |
| afterRegistration | UseRegistrationFlowOptions["afterRegistration"] \| undefined | —       | no       | —           |

## Slots

| Name          | Bindings                           | Description |
| ------------- | ---------------------------------- | ----------- |
| before-fields | &#123; submitting: boolean; &#125; | —           |
| before-submit | &#123; submitting: boolean; &#125; | —           |
