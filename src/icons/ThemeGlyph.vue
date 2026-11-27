<script setup>
defineProps({
  theme: {
    type: String,
    default: 'dark',
    validator: (value) => value === 'dark' || value === 'light',
  },
})
</script>

<template>
  <svg
    class="theme-glyph"
    viewBox="0 0 24 24"
    width="15"
    height="15"
    fill="none"
    stroke="currentColor"
    stroke-width="1.5"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <template v-if="theme === 'dark'">
      <path d="M20.2 14.2A8.2 8.2 0 0 1 9.8 3.8 8.4 8.4 0 1 0 20.2 14.2Z" />
      <path d="M17 4v3M15.5 5.5h3" opacity=".7" />
    </template>
    <template v-else>
      <circle cx="12" cy="12" r="3.7" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4" />
    </template>
  </svg>
</template>

<style scoped>
.theme-glyph {
  flex: 0 0 auto;
  width: 0.95rem;
  height: 0.95rem;
  stroke-width: 1.65;
  /* 15px 下轻微浮雕：底影压出厚度，主色微光保留线性识别度 */
  filter:
    drop-shadow(0 1px 0 color-mix(in srgb, var(--bg) 72%, transparent))
    drop-shadow(0 0 1px color-mix(in srgb, var(--accent) 12%, transparent));
}
</style>
