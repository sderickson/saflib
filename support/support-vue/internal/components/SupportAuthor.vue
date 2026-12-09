<template>
  <span class="d-inline-flex align-center ga-1">
    <UserRef v-if="author.kind === 'admin' && author.user_id" :id="author.user_id" variant="compact" />
    <template v-else>
      <span data-test="support-agent-label">{{ author.label ?? author.token_id }}</span>
      <v-chip size="x-small" variant="outlined">{{ agentLabel }}</v-chip>
    </template>
  </span>
</template>

<script setup lang="ts">
/** Who wrote a staff note or draft: a site admin (as a person) or an agent (by its ops token's name). */
import UserRef from "@saflib/ory-kratos-vue/components/UserRef.vue";

defineProps<{
  /** The author as the admin routes return it. */
  author: { kind: "admin" | "agent"; user_id: string | null; token_id: string | null; label: string | null };
  /** The chip shown beside an agent's name. */
  agentLabel: string;
}>();
</script>
