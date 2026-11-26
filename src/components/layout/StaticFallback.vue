<script setup>
import { computed } from 'vue'
import { staticCopy } from '@/data/site.js'
import { useReducedMotion } from '@/composables/useReducedMotion.js'

const { isStatic } = useReducedMotion()

/** 从静态模式切回完整动效：移除 static，并显式标记 motion=full。 */
const fullMotionHref = computed(() => {
  if (typeof window === 'undefined') return '?motion=full'

  try {
    const url = new URL(window.location.href)
    url.searchParams.delete('static')
    url.searchParams.set('motion', 'full')
    return url.href
  } catch (error) {
    return '?motion=full'
  }
})
</script>

<template>
  <aside v-if="isStatic" class="static-fallback" aria-label="静态阅读模式">
    <span class="static-fallback__label">{{ staticCopy.label }}</span>
    <a class="static-fallback__action" :href="fullMotionHref">{{ staticCopy.action }}</a>
  </aside>
</template>

<style scoped>
.static-fallback {
  position: fixed;
  bottom: max(var(--space-4), env(safe-area-inset-bottom));
  left: calc(var(--nav-width) + var(--space-4));
  z-index: var(--z-back-top);
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
  padding: 0.45rem 0.65rem;
  border: var(--border-width) solid var(--line);
  background: var(--paper);
  box-shadow: var(--shadow-2);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  line-height: 1.4;
}

.static-fallback__label {
  color: var(--ink-dim);
  letter-spacing: var(--tracking-wide);
  white-space: nowrap;
}

.static-fallback__action {
  color: var(--accent);
  text-decoration: none;
  white-space: nowrap;
}

.static-fallback__action:hover {
  text-decoration: underline;
  text-underline-offset: 0.2em;
}

@media (max-width: 899px) {
  .static-fallback {
    right: calc(var(--space-4) + 3.1rem);
    bottom: max(var(--space-4), env(safe-area-inset-bottom));
    left: var(--space-4);
    justify-content: space-between;
  }
}
</style>
