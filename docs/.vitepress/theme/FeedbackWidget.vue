<script setup>
import { ref, onMounted } from 'vue'

const feedback = ref(null)
const submitted = ref(false)
const pagePath = ref('')

onMounted(() => {
  pagePath.value = window.location.pathname
})

function submit(value) {
  feedback.value = value
  submitted.value = true
  // Send to Plausible or your analytics
  if (window.plausible) {
    window.plausible('docs-feedback', { props: { page: pagePath.value, helpful: value } })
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
.feedback-thanks p {
  margin: 0;
  color: var(--vp-c-text-2);
}
</style>
