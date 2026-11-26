<script setup>
import { computed } from 'vue'
import ThemeGlyph from '@/icons/ThemeGlyph.vue'
import { themeOptions, themes } from '@/data/site.js'
import { useTheme } from '@/composables/useTheme.js'

const props = defineProps({
  variant: {
    type: String,
    default: 'nav',
    validator: (value) => value === 'nav' || value === 'boot',
  },
})

const { theme, setTheme, toggleTheme } = useTheme()

const current = computed(() => themes[theme.value] || themes.dark)
const nextTheme = computed(() => (theme.value === 'dark' ? themes.light : themes.dark))
const currentLabel = computed(() => current.value.label)

function choose(value) {
  setTheme(value)
}

function toggle() {
  toggleTheme()
}
</script>

<template>
  <div v-if="props.variant === 'boot'" class="theme-toggle theme-toggle--boot" role="group" aria-label="开屏风格">
    <span class="theme-toggle__label">开屏风格</span>
    <span class="theme-toggle__segments">
      <button
        v-for="option in themeOptions"
        :key="option.id"
        type="button"
        class="theme-toggle__segment"
        :class="{ 'is-on': theme === option.id }"
        :aria-pressed="theme === option.id"
        @click="choose(option.id)"
      >
        {{ option.label }}
      </button>
    </span>
  </div>

  <button
    v-else
    type="button"
    class="theme-toggle theme-toggle--nav"
    :aria-label="nextTheme.ariaLabel"
    :title="nextTheme.ariaLabel"
    @click="toggle"
  >
    <ThemeGlyph :theme="theme" />
    <span class="theme-toggle__text">{{ currentLabel }}</span>
    <span class="theme-toggle__arrow" aria-hidden="true">↗</span>
  </button>
</template>

<style scoped>
.theme-toggle {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
}

.theme-toggle--boot {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2);
  border: var(--border-width) solid var(--line);
  background: var(--paper-soft);
}

.theme-toggle__label {
  padding-inline: var(--space-2);
  color: var(--ink-dim);
  font-size: 0.62rem;
  letter-spacing: var(--tracking-wide);
  white-space: nowrap;
}

.theme-toggle__segments {
  display: inline-flex;
  align-items: stretch;
  border: var(--border-width) solid var(--line);
}

.theme-toggle__segment {
  min-height: 2rem;
  padding: 0.35rem 0.75rem;
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.04em;
  line-height: 1.3;
  transition:
    color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out);
}

.theme-toggle__segment + .theme-toggle__segment {
  border-left: var(--border-width) solid var(--line);
}

.theme-toggle__segment:hover {
  color: var(--ink);
}

.theme-toggle__segment.is-on {
  color: var(--accent);
  background: var(--accent-soft);
}

.theme-toggle--nav {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  width: 100%;
  min-height: 2.4rem;
  padding: 0.45rem 0.65rem;
  border: var(--border-width) solid var(--line);
  color: var(--ink-dim);
  font-size: 0.66rem;
  letter-spacing: 0.04em;
  line-height: 1.3;
  text-align: left;
  transition:
    color var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out);
}

.theme-toggle--nav:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.theme-toggle__text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.theme-toggle__arrow {
  margin-left: auto;
  font-size: 0.7rem;
  opacity: 0.55;
}

@media (max-width: 460px) {
  .mobile-bar .theme-toggle--nav {
    width: 2.45rem;
    min-height: 2.45rem;
    justify-content: center;
    padding: 0;
  }

  .mobile-bar .theme-toggle__text,
  .mobile-bar .theme-toggle__arrow {
    display: none;
  }
}
</style>
