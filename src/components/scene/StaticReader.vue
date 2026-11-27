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

/* ============================================================
   浅 · 档案纸：静态阅读专属对比增强
   静态文档流没有舞台深底，次要小字直接压在旧纸/软木纹理上；
   只收紧 .static-reader 内部 token，不碰全局 [data-theme="light"]，
   也不影响 scene 模式。
   ============================================================ */
html[data-theme="light"] .static-reader {
  --ink-dim: #2b2317;
  --ink-faint: #3c3020;
  --line: rgba(45, 32, 16, 0.38);
}

/* 常见小字容器：统一锚到加深后的次要色/正文色，避免组件内局部
   color-mix 或继承链把字压回浅色；只改颜色，不动字号/间距/布局。 */
html[data-theme="light"] .static-reader :deep(.section-lead),
html[data-theme="light"] .static-reader :deep(.eb-lead),
html[data-theme="light"] .static-reader :deep(.face-experiment__note) {
  color: var(--ink);
}

html[data-theme="light"] .static-reader :deep(.next-lead),
html[data-theme="light"] .static-reader :deep(.next-lead__body),
html[data-theme="light"] .static-reader :deep(.pinbar__label),
html[data-theme="light"] .static-reader :deep(.chase__note),
html[data-theme="light"] .static-reader :deep(.src-note p),
html[data-theme="light"] .static-reader :deep(.src-item),
html[data-theme="light"] .static-reader :deep(.li-sub),
html[data-theme="light"] .static-reader :deep(.ss-item em) {
  color: var(--ink);
}

/* 拼板小卡说明 / 登记簿编号属于组件内硬编码的浅棕字，
   在浅色静态页上仍偏低；只加深这两组微标签，不改字号与布局。 */
html[data-theme="light"] .static-reader :deep(.eb-card__cap),
html[data-theme="light"] .static-reader :deep(.eb-person__meta),
html[data-theme="light"] .static-reader :deep(.eb-person__no),
html[data-theme="light"] .static-reader :deep(.eb-intake__no),
html[data-theme="light"] .static-reader :deep(.rb-no) {
  color: #3a2b16;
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
