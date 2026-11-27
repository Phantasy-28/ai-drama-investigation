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
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
}

/* 开屏：旧纸面板 + 分段 toggle */
.theme-toggle--boot {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  padding: 0.28rem;
  border: var(--border-width) solid var(--line);
  border-radius: var(--radius-md);
  background:
    linear-gradient(180deg, var(--button-sheen), transparent 42%),
    var(--paper-soft);
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--paper) 62%, transparent),
    var(--shadow-1);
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
  gap: 0.14rem;
  padding: 0.16rem;
  border: var(--border-width) solid var(--line);
  border-radius: var(--radius-sm);
  background: color-mix(in srgb, var(--bg-2) 74%, transparent);
}

.theme-toggle__segment {
  min-height: 2rem;
  padding: 0.35rem 0.75rem;
  border-radius: var(--radius-xs);
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.04em;
  line-height: 1.3;
  transition:
    color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out),
    box-shadow var(--duration-fast) var(--ease-out);
}

.theme-toggle__segment:hover {
  color: var(--ink);
  background: var(--ink-soft);
}

.theme-toggle__segment.is-on {
  color: color-mix(in srgb, var(--accent) 70%, var(--ink));
  background: var(--accent-soft);
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--accent) 34%, transparent),
    0 1px 0 color-mix(in srgb, var(--paper) 52%, transparent);
}

/* 导航：纸/铜材质按钮 */
.theme-toggle--nav {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  width: 100%;
  min-height: 2.5rem;
  padding: 0.45rem 0.65rem;
  border: var(--border-width) solid var(--line);
  border-radius: var(--radius-md);
  background:
    linear-gradient(180deg, var(--button-sheen), transparent 44%),
    color-mix(in srgb, var(--paper) 46%, transparent);
  box-shadow: inset 0 1px 0 color-mix(in srgb, var(--paper) 34%, transparent);
  color: var(--ink-dim);
  font-size: 0.66rem;
  letter-spacing: 0.04em;
  line-height: 1.3;
  text-align: left;
  transition:
    color var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out),
    box-shadow var(--duration-fast) var(--ease-out),
    transform var(--duration-fast) var(--ease-out);
}

.theme-toggle--nav:hover {
  border-color: color-mix(in srgb, var(--accent) 62%, var(--line));
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--paper) 46%, transparent),
    0 10px 20px -16px rgba(0, 0, 0, 0.7);
  color: var(--accent);
  transform: translateY(-1px);
}

.theme-toggle__text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.theme-toggle__arrow {
  margin-left: auto;
  color: var(--gold);
  font-size: 0.7rem;
  opacity: 0.72;
  transition:
    color var(--duration-fast) var(--ease-out),
    transform var(--duration-fast) var(--ease-out);
}

.theme-toggle--nav:hover .theme-toggle__arrow {
  color: var(--accent);
  transform: translate(1px, -1px);
}

@media (max-width: 460px) {
  .mobile-bar .theme-toggle--nav {
    width: 2.45rem;
    min-height: 2.45rem;
    justify-content: center;
    padding: 0;
    border-radius: var(--radius-sm);
  }

  .mobile-bar .theme-toggle__text,
  .mobile-bar .theme-toggle__arrow {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .theme-toggle--nav:hover {
    transform: none;
  }

  .theme-toggle--nav:hover .theme-toggle__arrow {
    transform: none;
  }
}
</style>
