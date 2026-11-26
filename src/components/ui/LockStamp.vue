<script setup>
import { lockCopy } from '@/data/site.js'

defineProps({
  label: {
    type: String,
    default: lockCopy.title,
  },
  hint: {
    type: String,
    default: lockCopy.hint,
  },
})
</script>

<template>
  <div class="lock-stamp" role="note">
    <span class="lock-stamp__seal">{{ label }}</span>
    <p v-if="hint" class="lock-stamp__hint">{{ hint }}</p>
  </div>
</template>

<style scoped>
.lock-stamp {
  display: flex;
  max-width: 28rem;
  flex-direction: column;
  align-items: center;
  gap: var(--space-6);
  text-align: center;
}

.lock-stamp__seal {
  display: inline-block;
  padding: 0.9rem 1.8rem;
  border: 2px solid var(--gold);
  box-shadow:
    inset 0 0 0 3px var(--bg-2),
    inset 0 0 0 4px var(--gold);
  color: var(--gold);
  font-family: var(--font-serif);
  font-size: clamp(1.45rem, 4vw, 2.1rem);
  font-weight: 600;
  letter-spacing: 0.3em;
  line-height: 1.2;
  transform: rotate(-2.4deg);
  opacity: 0.9;
}

.lock-stamp__hint {
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  letter-spacing: 0.03em;
  line-height: 1.8;
}
</style>
