<script setup>
defineProps({
  no: { type: String, default: '' },
  title: { type: String, default: '' },
  anchor: { type: String, default: '' },
  as: { type: String, default: 'h3' },
})
</script>

<template>
  <component :is="as" :id="anchor || undefined" class="section-subhead">
    <span v-if="no" class="section-subhead__no">{{ no }}</span>
    <span class="section-subhead__title">{{ title }}</span>
  </component>
</template>

<style scoped>
.section-subhead {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.55rem 0.8rem;
  width: min(100%, 64rem);
  margin: clamp(2rem, 4vw, 3rem) auto clamp(1rem, 2vw, 1.35rem);
  padding-bottom: 0.55rem;
  border-bottom: 1px solid color-mix(in srgb, var(--line) 78%, transparent);
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.38rem, 1.15rem + 0.7vw, 1.72rem);
  font-weight: 600;
  line-height: 1.45;
  scroll-margin-top: clamp(4.5rem, 12vh, 7rem);
}

.section-subhead__no {
  color: color-mix(in srgb, var(--gold) 82%, var(--ink));
  font-family: var(--font-mono);
  font-size: 0.8rem;
  font-weight: 500;
  letter-spacing: 0.12em;
}

.section-subhead__title {
  min-width: 0;
  overflow-wrap: anywhere;
}

@media (max-width: 640px) {
  .section-subhead {
    margin-top: 1.7rem;
    font-size: 1.2rem;
  }
}
</style>
