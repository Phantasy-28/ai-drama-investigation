<script setup>
import { computed } from 'vue'
import SectionHead from '@/components/ui/SectionHead.vue'
import PinBar from '@/components/layout/PinBar.vue'
import PaperCard from '@/components/design/PaperCard.vue'
import Pin3D from '@/components/design/Pin3D.vue'
import ChaseTimeline from './ChaseTimeline.vue'
import GovernanceBlocks from './GovernanceBlocks.vue'
import { sanitizeRich } from './richText.js'
import { EVIDENCE_51, INTRO, META, PINBAR } from '@/data/chapters/boundary.js'

/**
 * 06 边界与归途 · 在狂奔中锚定方向 —— 幕式舞台的主内容。
 *
 * 结构：H2 / lead → 纸页 intro → 证物6.1 规则渐明（CHASE 五节点）
 *       → 证物6.2 归途渐显（平台治理 / 规范授权两块静态内容 + 结语）。
 * 旧翻转卡组件不再渲染（文件保留）。
 *
 * 幕式约束：
 * - 不创建 ScrollTrigger、pin、scrub 或长滚动依赖；滚动由 A 的 .scene-scroll 负责；
 * - boundary → board 由 A 的 SceneFooter「把边界证据贴上线索板」推进并 pinGroup；
 * - 旧 PinBar 只在静态阅读中保留（scene 下 A 也会 CSS 隐藏），不参与幕式推进；
 * - 纸卡层次只用 E 的 PaperCard / Pin3D 补；6.2 改成两块静态卡 + 结语后不再有翻转交互。
 */

const sceneMode =
  typeof document !== 'undefined' &&
  document.documentElement.getAttribute('data-scene-mode') === '1'

const introHtml = computed(() => sanitizeRich(INTRO.html))
</script>

<template>
  <section
    id="boundary"
    class="chapter boundary"
    aria-labelledby="boundary-title"
    data-chapter="boundary"
  >
    <SectionHead
      heading-id="boundary-title"
      :no="META.chapter"
      :kicker="META.eyebrow"
      :title="META.title"
      :lead="META.leadText"
    />

    <div class="chapter-body boundary__body">
      <PaperCard class="boundary__note" tone="paper">
        <Pin3D class="pin-3d--pin-top boundary__pin" tone="brass" />
        <!-- eslint-disable-next-line vue/no-v-html -->
        <p class="boundary__intro" v-html="introHtml"></p>
      </PaperCard>

      <ChaseTimeline :chase="EVIDENCE_51.chase" class="boundary__chase" />

      <GovernanceBlocks class="boundary__gov" />

      <!-- 静态阅读保留旧推进件；scene 下由 A 的 SceneFooter 推进，A 也会隐藏它 -->
      <PinBar
        v-if="!sceneMode"
        group="boundary"
        :evidence-label="PINBAR.value"
        class="boundary__pinbar"
      />
    </div>
  </section>
</template>

<style scoped>
html[data-scene-mode="1"] .boundary {
  padding-top: clamp(2.75rem, 7vh, 4.5rem);
  padding-bottom: clamp(2.5rem, 7vh, 4rem);
}

.boundary {
  min-width: 0;
}

.boundary__body {
  display: grid;
  gap: clamp(2.1rem, 4.2vw, 3.4rem);
  min-width: 0;
}

/* 覆盖 layout.css 的 .chapter-body > * + *，间距统一交给 grid gap */
.boundary__body > * {
  margin-top: 0;
}

/* ---------------- 开篇纸页 ---------------- */

.boundary__note {
  position: relative;
  width: min(100%, 58rem);
  margin-top: 0.6rem;
  padding: clamp(1.35rem, 2.8vw, 2rem) clamp(1.2rem, 3vw, 1.9rem)
    clamp(1.45rem, 3vw, 2.1rem);
}

.boundary__pin {
  top: -0.62rem;
}

.boundary__intro {
  max-width: 54rem;
  color: var(--ink-dim);
  font-size: var(--text-md);
  letter-spacing: 0.01em;
  line-height: 2;
  overflow-wrap: anywhere;
}

/* ---------------- 证物 6.1 / 6.2 的纸卡间距 ---------------- */

.boundary__chase,
.boundary__gov {
  min-width: 0;
}

@media (max-width: 640px) {
  .boundary__intro {
    font-size: var(--text-base);
    line-height: 1.95;
  }

  .boundary__body {
    gap: 1.9rem;
  }

  .boundary__note {
    margin-top: 0.75rem;
    padding: 1.2rem 1rem 1.3rem;
  }
}
</style>
