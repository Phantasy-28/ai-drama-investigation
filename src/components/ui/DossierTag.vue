<script setup>
defineProps({
  no: {
    type: String,
    default: '',
  },
  label: {
    type: String,
    default: '',
  },
  tone: {
    type: String,
    default: 'accent',
    validator: (value) => ['accent', 'blue', 'muted', 'alert', 'gold'].includes(value),
  },
})
</script>

<template>
  <span class="dossier-tag" :class="`dossier-tag--${tone}`">
    <span v-if="no" class="dossier-tag__no">{{ no }}</span>
    <span class="dossier-tag__label">
      <slot>{{ label }}</slot>
    </span>
  </span>
</template>

<style scoped>
.dossier-tag {
  display: inline-flex;
  align-items: baseline;
  gap: var(--space-2);
  padding: 0.18rem 0;
  border-left: 2px solid currentColor;
  color: var(--accent);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  line-height: 1.5;
}

.dossier-tag--blue {
  color: var(--accent-2);
}

.dossier-tag--muted {
  color: var(--ink-dim);
}

.dossier-tag--alert {
  color: var(--alert);
}

.dossier-tag--gold {
  color: var(--gold);
}

.dossier-tag__no,
.dossier-tag__label {
  padding-left: 0.12rem;
}

.dossier-tag__no {
  flex: 0 0 auto;
  font-weight: 700;
}

.dossier-tag__label {
  color: currentColor;
  overflow-wrap: anywhere;
}
</style>
