<template>
  <AsyncPage :loader="asyncLoader" :page-component="SentEmailsPage" />
</template>

<script setup lang="ts">
/**
 * The admin Sent emails page: the emails the mock email backend captured (the
 * server only lists them while it's mocking email sends), newest first,
 * filterable by recipient; pick one to read it as text or HTML. For checking a
 * product's emails in development and tests.
 */
import { defineAsyncComponent, provide } from "vue";
import AsyncPage from "@saflib/vue/components/AsyncPage.vue";
import { useAsyncPageDocumentTitle } from "@saflib/vue/composables/useAsyncPageDocumentTitle";
import {
  sentEmailsLoaderKey,
  useSentEmailsLoader,
} from "#internal/pages/sent-emails/SentEmails.loader.ts";
import { sent_emails as strings } from "#internal/pages/sent-emails/SentEmails.strings.ts";

useAsyncPageDocumentTitle(strings.documentTitle);

const loader = useSentEmailsLoader();
provide(sentEmailsLoaderKey, loader);

const asyncLoader = () => ({ sentEmailsQuery: loader.sentEmailsQuery });

const SentEmailsPage = defineAsyncComponent(() => import("#internal/pages/sent-emails/SentEmailsPage.vue"));
</script>
