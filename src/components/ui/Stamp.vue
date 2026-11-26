<script setup>
defineProps({
  label: {
    type: String,
    default: '',
  },
  tone: {
    type: String,
    default: 'accent',
    validator: (value) => ['accent', 'alert', 'gold', 'ink'].includes(value),
  },
  rotate: {
    type: Boolean,
    default: false,
  },
})
</script>

<template>
  <span
    class="ui-stamp"
    :class="[`ui-stamp--${tone}`, { 'ui-stamp--rotated': rotate }]"
  >
    <slot>{{ label }}</slot>
  </span>
</template>

<style scoped>
.ui-stamp {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.36rem 0.62rem;
  border: 2px solid currentColor;
  box-shadow: inset 0 0 0 1px currentColor;
  color: var(--accent);
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.14em;
  line-height: 1.25;
  text-align: center;
  white-space: nowrap;
  opacity: 0.92;
}

.ui-stamp--alert {
  color: var(--alert);
}

.ui-stamp--gold {
  color: var(--gold);
}

.ui-stamp--ink {
  color: var(--ink);
}

.ui-stamp--rotated {
  transform: rotate(-2.5deg);
}
</style>
