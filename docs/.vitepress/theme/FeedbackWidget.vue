<script setup>
import { ref, onMounted } from 'vue'

const feedback = ref(null)
const submitted = ref(false)
const pagePath = ref('')
const reason = ref('')
const reasonSubmitted = ref(false)

onMounted(() => {
  pagePath.value = window.location.pathname
})

function submit(value) {
  feedback.value = value
  if (value) {
    submitted.value = true
    if (window.plausible) {
      window.plausible('docs-feedback', { props: { page: pagePath.value, helpful: 'yes' } })
    }
  }
}

function submitReason() {
  reasonSubmitted.value = true
  submitted.value = true
  if (window.plausible) {
    window.plausible('docs-feedback', { props: { page: pagePath.value, helpful: 'no', reason: reason.value } })
  }
}
</script>

<template>
  <div class="feedback-widget" v-if="!submitted">
    <p class="feedback-question">Was this page helpful?</p>
    <div class="feedback-buttons">
      <button @click="submit(true)" class="feedback-btn feedback-yes">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14z"/><path d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>
        Yes
      </button>
      <button @click="submit(false)" class="feedback-btn feedback-no">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3H10z"/><path d="M17 2h3a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-3"/></svg>
        No
      </button>
    </div>
  </div>
  <div class="feedback-widget" v-else-if="feedback === false && !reasonSubmitted">
    <p class="feedback-question">What was missing?</p>
    <div class="feedback-reason">
      <input
        v-model="reason"
        type="text"
        placeholder="e.g. missing code example, unclear steps..."
        class="feedback-input"
        @keyup.enter="submitReason"
      />
      <button @click="submitReason" class="feedback-btn feedback-submit" :disabled="!reason.trim()">Send</button>
    </div>
    <p class="feedback-hint">Or <a href="https://github.com/AgentWatch-dev/AgentWatch/issues" target="_blank" rel="noopener">open an issue on GitHub</a></p>
  </div>
  <div class="feedback-widget feedback-thanks" v-else>
    <p>Thanks for your feedback!</p>
  </div>
</template>

<style scoped>
.feedback-widget {
  margin-top: 2rem;
  padding: 1.5rem;
  border: 1px solid var(--vp-c-border);
  border-radius: 8px;
  text-align: center;
}
.feedback-question {
  margin: 0 0 1rem;
  font-weight: 600;
  color: var(--vp-c-text-1);
}
.feedback-buttons {
  display: flex;
  gap: 0.75rem;
  justify-content: center;
}
.feedback-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1.25rem;
  border: 1px solid var(--vp-c-border);
  border-radius: 6px;
  background: transparent;
  color: var(--vp-c-text-1);
  cursor: pointer;
  font-size: 0.875rem;
  transition: all 0.2s;
}
.feedback-btn:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}
.feedback-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.feedback-yes:hover {
  background: rgba(34, 197, 94, 0.1);
  border-color: #22c55e;
  color: #22c55e;
}
.feedback-no:hover {
  background: rgba(239, 68, 68, 0.1);
  border-color: #ef4444;
  color: #ef4444;
}
.feedback-reason {
  display: flex;
  gap: 0.5rem;
  max-width: 400px;
  margin: 0 auto;
}
.feedback-input {
  flex: 1;
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--vp-c-border);
  border-radius: 6px;
  background: transparent;
  color: var(--vp-c-text-1);
  font-size: 0.875rem;
  outline: none;
}
.feedback-input:focus {
  border-color: var(--vp-c-brand-1);
}
.feedback-submit {
  padding: 0.5rem 1rem;
  background: var(--vp-c-brand-1);
  color: white;
  border: none;
}
.feedback-submit:hover {
  opacity: 0.9;
}
.feedback-hint {
  margin: 0.75rem 0 0;
  font-size: 0.75rem;
  color: var(--vp-c-text-3);
}
.feedback-hint a {
  color: var(--vp-c-brand-1);
  text-decoration: underline;
}
.feedback-thanks p {
  margin: 0;
  color: var(--vp-c-text-2);
}
</style>
