<script setup>
import { computed } from 'vue'
import { SCENES } from '@/scenes/registry.js'
import { staticCopy } from '@/data/site.js'

/**
 * StaticReader —— ?static=1 / prefers-reduced-motion 的文档流降级。
 *
 * - 按 hero → sources 顺序渲染全部主幕；
 * - 不做场景转场、无导航锁、无 footer 推挤；
 * - 各内容组件在 motion !== full 时自行关闭模型动画 / 显示最终态。
 */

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
  <main id="main" class="static-reader" tabindex="-1">
    <div
      v-for="scene in SCENES"
      :key="scene.id"
      class="static-reader__scene"
      :data-static-scene="scene.id"
    >
      <component :is="scene.component" v-if="scene.component" />
    </div>

    <a class="static-reader__switch" :href="fullMotionHref">
      {{ staticCopy.action }}
    </a>
  </main>
</template>

<style scoped>
.static-reader {
  position: relative;
  display: block;
  width: 100%;
  overflow-x: clip;
}

.static-reader__scene {
  position: relative;
  width: 100%;
  max-width: 100%;
  overflow-x: clip;
}

.static-reader__switch {
  position: fixed;
  right: max(1rem, env(safe-area-inset-right));
  bottom: max(1rem, env(safe-area-inset-bottom));
  z-index: var(--z-back-top, 70);
  display: inline-flex;
  align-items: center;
  min-height: 2.4rem;
  padding: 0.45rem 0.85rem;
  border: var(--border-width, 1px) solid var(--line);
  border-radius: var(--radius-pill);
  background: var(--paper);
  box-shadow: var(--shadow-2);
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.04em;
  line-height: 1.4;
  text-decoration: none;
  transition:
    color var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out);
}

.static-reader__switch:hover,
.static-reader__switch:focus-visible {
  border-color: var(--accent);
  color: var(--accent);
}

.static-reader__switch:focus-visible {
  outline: 2px solid var(--focus-ring, var(--accent));
  outline-offset: 3px;
}

@media (max-width: 899px) {
  .static-reader__switch {
    right: max(0.75rem, env(safe-area-inset-right));
    bottom: max(0.75rem, env(safe-area-inset-bottom));
  }
}
</style>
