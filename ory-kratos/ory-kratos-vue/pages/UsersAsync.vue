<template>
  <UsersPage />
</template>

<script setup lang="ts">
/**
 * The admin Users page: everyone with an account, searchable by name, email or
 * id, with site admins pinned to the top; open one for their details and links
 * to their activity.
 */
import { defineAsyncComponent } from "vue";
import { useAsyncPageDocumentTitle } from "@saflib/vue/composables/useAsyncPageDocumentTitle";
import { users_page as strings } from "#internal/pages/users/Users.strings.ts";

useAsyncPageDocumentTitle(strings.documentTitle);

// The list loads on the page itself as the search changes.
const UsersPage = defineAsyncComponent(() => import("#internal/pages/users/UsersPage.vue"));
</script>
