<template>
  <div class="review-question" :data-question="question.id" :data-status="question.status">
    <div class="review-question__head">
      <v-icon icon="mdi-help-circle-outline" size="18" class="review-question__icon" />
      <span class="review-question__prompt">{{ question.prompt }}</span>
      <v-chip size="x-small" :color="STATUS[question.status].color" variant="tonal" data-test="question-status">
        {{ STATUS[question.status].label }}
      </v-chip>
    </div>
    <ReviewMarkdown v-if="question.context" :source="question.context" class="review-question__context" />

    <v-radio-group v-if="question.options.length" v-model="choice" density="compact" hide-details :readonly="landed" class="review-question__options">
      <v-radio v-for="o in question.options" :key="o.id" :value="o.id" :data-option="o.id">
        <template #label>
          <span>{{ o.label }}</span>
          <v-chip v-if="o.current" size="x-small" variant="outlined" class="ms-2">current</v-chip>
        </template>
      </v-radio>
    </v-radio-group>
    <p v-else-if="question.current_text" class="review-question__current">
      <span class="text-medium-emphasis">Current:</span> {{ question.current_text }}
    </p>

    <p v-if="landed && question.answer?.text" class="review-question__current" data-test="question-answer">
      <span class="text-medium-emphasis">Your {{ question.options.length ? "note" : "answer" }}:</span> {{ question.answer.text }}
    </p>
    <v-textarea
      v-if="!landed"
      v-model="text"
      :label="question.options.length ? 'Note (optional)' : 'Your answer'"
      rows="1"
      auto-grow
      density="compact"
      variant="outlined"
      hide-details
      class="review-question__text"
      data-test="question-text"
    />

    <div v-if="!landed" class="review-question__actions">
      <v-btn size="small" variant="tonal" color="primary" :disabled="!dirty || empty" :loading="saving" data-test="question-save" @click="save">
        Save
      </v-btn>
      <v-btn
        v-if="currentOption && question.status !== 'settled'"
        size="small"
        variant="text"
        :loading="saving"
        data-test="question-keep"
        @click="keepCurrent"
      >
        Keep current
      </v-btn>
      <v-btn v-if="question.answer" size="small" variant="text" :loading="saving" data-test="question-clear" @click="clear">Clear</v-btn>
      <span v-if="question.answer" class="text-caption text-medium-emphasis">Answered {{ formatShortDateTime(question.answer.answered_at) }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { formatShortDateTime } from "@saflib/vue/lib/date-format";
import ReviewMarkdown from "./ReviewMarkdown.vue";
import { usePutReviewAnswer } from "@saflib/dev-site-sdk/requests/review/answer";
import type { ReviewQuestion } from "../../review-format.ts";

/**
 * A question the branch's author poses in a bundle, answered inline: pick an
 * option (the author marks which is current) and/or write a note, or answer a
 * free-form question in text. On a branch that landed, it shows what was answered.
 */
const props = defineProps<{ question: ReviewQuestion; bundle: string; subdomain: string; baseRef: string; headRef: string; repo?: string | null; landed?: boolean }>();

const STATUS: Record<ReviewQuestion["status"], { label: string; color: string }> = {
  unanswered: { label: "Unanswered", color: "warning" },
  waiting: { label: "Waiting on the author", color: "info" },
  changed: { label: "Changed since you answered", color: "warning" },
  settled: { label: "Settled", color: "success" },
};

const choice = ref<string | null>(null);
const text = ref("");
const reset = () => {
  choice.value = props.question.answer?.choice ?? null;
  text.value = props.question.answer?.text ?? "";
};
watch(() => props.question.answer, reset, { immediate: true });

const currentOption = computed(() => props.question.options.find((o) => o.current) ?? null);
const dirty = computed(() => choice.value !== (props.question.answer?.choice ?? null) || text.value !== (props.question.answer?.text ?? ""));
const empty = computed(() => choice.value === null && !text.value.trim());

const mutation = usePutReviewAnswer(props.subdomain);
const saving = computed(() => mutation.isPending.value);
const send = (body: { choice: string | null; text: string | null }) =>
  mutation.mutate({ bundle: props.bundle, question: props.question.id, base: props.baseRef, head: props.headRef, ...(props.repo ? { repo: props.repo } : {}), ...body });

function save() {
  send({ choice: choice.value, text: text.value.trim() ? text.value : null });
}
function keepCurrent() {
  send({ choice: currentOption.value!.id, text: text.value.trim() ? text.value : null });
}
function clear() {
  send({ choice: null, text: null });
}
</script>

<style scoped>
.review-question {
  border-left: 3px solid rgba(var(--v-theme-primary), 0.4);
  padding: 6px 0 8px 12px;
  margin: 8px 0;
}
.review-question[data-status="settled"] {
  border-left-color: rgba(var(--v-theme-success), 0.5);
}
.review-question__head {
  display: flex;
  align-items: center;
  gap: 8px;
}
.review-question__prompt {
  font-weight: 600;
}
.review-question__context {
  margin-top: 4px;
}
.review-question__current {
  margin: 6px 0;
  font-size: 0.9rem;
}
.review-question__text {
  margin-top: 6px;
  max-width: 720px;
}
.review-question__actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 6px;
}
</style>
