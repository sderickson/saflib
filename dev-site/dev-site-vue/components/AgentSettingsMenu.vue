<template>
  <v-menu location="bottom end" :close-on-content-click="false">
    <template #activator="{ props: menuProps }">
      <v-btn
        v-bind="menuProps"
        icon="mdi-cog"
        variant="text"
        title="Settings"
        aria-label="Settings"
      />
    </template>
    <v-card min-width="240" class="agent-settings-menu">
      <v-card-title class="text-body-2 font-weight-medium py-3">
        Settings
      </v-card-title>
      <v-divider />
      <v-list density="compact" nav>
        <v-list-subheader>Agent</v-list-subheader>
        <v-list-item
          v-for="option in AGENT_CLI_OPTIONS"
          :key="option.value"
          :title="option.title"
          :subtitle="option.subtitle"
          :active="agentCli === option.value"
          rounded="lg"
          @click="setAgentCli(option.value)"
        >
          <template #append>
            <v-icon
              v-if="agentCli === option.value"
              icon="mdi-check"
              size="small"
              color="primary"
            />
          </template>
        </v-list-item>
      </v-list>
      <template v-if="sharing && sharing.host_port && !sharing.read_only">
        <v-divider />
        <v-list density="compact">
          <v-list-subheader>Sharing</v-list-subheader>
          <v-list-item
            title="Share a read-only view"
            :subtitle="`Port ${sharing.host_port} on this machine's network address`"
          >
            <template #append>
              <v-switch
                :model-value="sharing.on"
                color="primary"
                density="compact"
                hide-details
                inset
                aria-label="Share a read-only view on the network"
                @update:model-value="(v) => setOn(!!v)"
              />
            </template>
          </v-list-item>
        </v-list>
      </template>
    </v-card>
  </v-menu>
</template>

<script setup lang="ts">
import { AGENT_CLI_OPTIONS, useAgentSettings } from "../agent-settings.ts";
import { useSharing } from "../sharing.ts";

const { agentCli, setAgentCli } = useAgentSettings();
const { sharing, setOn } = useSharing();
</script>
