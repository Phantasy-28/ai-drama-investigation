<script setup>
import { computed } from 'vue'
import SectionHead from '@/components/ui/SectionHead.vue'
import SectionSubhead from '@/components/ui/SectionSubhead.vue'
import PinBar from '@/components/layout/PinBar.vue'
import PaperCard from '@/components/design/PaperCard.vue'
import Pin3D from '@/components/design/Pin3D.vue'
import ChaseTimeline from './ChaseTimeline.vue'
import FlipEvidenceCards from './FlipEvidenceCards.vue'
import TwoRoundsGovernance from './TwoRoundsGovernance.vue'
import { sanitizeRich } from './richText.js'
import {
  CLOSING,
  EVIDENCE_51,
  EVIDENCE_62,
  EVIDENCE_63,
  INTRO,
  META,
  PINBAR,
} from '@/data/chapters/boundary.js'

/**
 * 07 边界与归途 · 在狂奔中锚定方向 —— 幕式舞台的主内容。
 *
 * 结构：H2 / lead → 纸页 intro → 证物6.1 规则渐明（CHASE 五节点）
 *       → 证物6.2 结案时才能翻开的一页（两张翻转卡）
 *       → 证物6.3 两轮专项治理（双档案袋 + 官方通告展开）
 *       → 章末结语。
 * 旧翻转卡与旧的「归途渐显」静态卡不再渲染（文件保留）。
 *
 * 幕式约束：
 * - 不创建 ScrollTrigger、pin、scrub 或长滚动依赖；滚动由 A 的 .scene-scroll 负责；
 * - boundary → board 由 A 的 SceneFooter「把边界证据贴上线索板」推进并 pinGroup；
 * - 旧 PinBar 只在静态阅读中保留（scene 下 A 也会 CSS 隐藏），不参与幕式推进；
 * - 纸卡层次只用 E 的 PaperCard / Pin3D 补；证物6.2 的翻转卡由 FlipEvidenceCards 渲染，
 *   证物6.3 的档案袋与官方文件由 TwoRoundsGovernance 渲染，展开/收起与焦点管理都在组件内。
 */

const sceneMode =
  typeof document !== 'undefined' &&
  document.documentElement.getAttribute('data-scene-mode') === '1'

const introHtml = computed(() => sanitizeRich(INTRO.html))
const closingHtml = computed(() => sanitizeRich(CLOSING.html))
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

      <SectionSubhead
        no="6.1"
        title="【互动】规则补位：2023–2026，五年五次落笔"
      />
      <ChaseTimeline :chase="EVIDENCE_51.chase" class="boundary__chase" />

      <SectionSubhead
        no="6.2"
        title='【互动】专项治理：2026 年两轮，从"低俗与盗版"到"同质化"'
      />
      <TwoRoundsGovernance class="boundary__trg" />

      <SectionSubhead
        no="6.3"
        title="【互动】平台与授权：红果治理 4.4 万部，戚薇数字分身开先例"
      />
      <FlipEvidenceCards
        :evidence="EVIDENCE_63"
        class="boundary__flip"
      />

      <figure class="boundary__closing">
        <!-- eslint-disable-next-line vue/no-v-html -->
        <blockquote class="boundary__closing-text" v-html="closingHtml"></blockquote>
      </figure>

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
  width: min(100%, 64rem);
  margin-top: 0.6rem;
  padding: clamp(1.35rem, 2.8vw, 2rem) clamp(1.2rem, 3vw, 1.9rem)
    clamp(1.45rem, 3vw, 2.1rem);
}

.boundary__pin {
  top: -0.62rem;
}

.boundary__intro {
  max-width: 64rem;
  color: var(--ink-dim);
  font-size: var(--text-md);
  letter-spacing: 0.01em;
  line-height: 2;
  white-space: nowrap;
  overflow-wrap: anywhere;
}

@media (max-width: 1199px) {
  .boundary__intro {
    max-width: none;
    white-space: normal;
  }
}

/* ---------------- 证物 6.1 / 6.2 / 6.3 的纸卡间距 ---------------- */

.boundary__chase,
.boundary__flip,
.boundary__trg {
  min-width: 0;
}

/* ---------------- 章末结语 ---------------- */

.boundary__closing {
  position: relative;
  margin: 0;
  padding: clamp(1.7rem, 4vw, 2.8rem) clamp(1rem, 3vw, 2rem);
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  background: linear-gradient(
    90deg,
    transparent,
    color-mix(in srgb, var(--paper) 55%, transparent),
    transparent
  );
  text-align: center;
}

.boundary__closing::before,
.boundary__closing::after {
  content: "";
  position: absolute;
  left: 50%;
  width: 0.45rem;
  height: 0.45rem;
  margin-left: -0.225rem;
  border: 1px solid color-mix(in srgb, var(--gold) 75%, transparent);
  transform: rotate(45deg);
  opacity: 0.7;
}

.boundary__closing::before {
  top: -0.28rem;
}

.boundary__closing::after {
  bottom: -0.28rem;
}

.boundary__closing-text {
  max-width: 60rem;
  margin: 0 auto;
  color: var(--ink);
  /* 结语比常规 calligraphy 更长：略降上限字号，桌面端保持两行成句 */
  font-family: var(--font-kai);
  font-size: clamp(1.12rem, 0.95rem + 1vw, 1.42rem);
  line-height: 1.95;
  letter-spacing: 0.04em;
  text-wrap: balance;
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
