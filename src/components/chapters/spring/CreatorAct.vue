<script setup>
import { computed } from 'vue'
import PinBar from '@/components/layout/PinBar.vue'
import PaperCard from '@/components/design/PaperCard.vue'
import Pin3D from '@/components/design/Pin3D.vue'
import SalaryBars from '@/components/charts/SalaryBars.vue'
import JobsChart from '@/components/charts/JobsChart.vue'
import RichText from '@/components/chapters/spring/RichText.vue'
import IndustryScaleChart from '@/components/chapters/spring/IndustryScaleChart.vue'
import ScriptQuoteChart from '@/components/chapters/spring/ScriptQuoteChart.vue'
import ScriptGuaranteeChart from '@/components/chapters/spring/ScriptGuaranteeChart.vue'
import JobPriceComparison from '@/components/chapters/spring/JobPriceComparison.vue'
import EditorQuoteChart from '@/components/chapters/spring/EditorQuoteChart.vue'
import ScriptRangeChart from '@/components/chapters/spring/ScriptRangeChart.vue'
import HiringSkillsChart from '@/components/chapters/spring/HiringSkillsChart.vue'
import { CREATOR, META } from '@/data/chapters/spring.js'

/**
 * 04 · 子幕一：被挤压的创作者（原 ch4）。
 *
 * 作为独立主幕渲染：原 H2 降为 H3；人证李楠 → 证物 3-1 工资条 →
 * 过渡段 → 3-2 行业扩容 → 3-3 行业两极 → 3-4 剧本报价 →
 * 3-5 剧本保底 → 3-6 ~ 3-9（C2 自包含图表）→ calligraphy。
 * 旧 pinbar / next-lead 只在静态阅读中保留，幕式舞台由 SceneFooter
 * 统一接管（creator → capacity），本组件不创建 ScrollTrigger / pin。
 */

const nextHref = computed(() =>
  CREATOR.nextLead.anchor ? `#${CREATOR.nextLead.anchor}` : CREATOR.nextLead.href,
)
</script>

<template>
  <section
    id="creator"
    class="chapter spring-act creator-act"
    aria-labelledby="creator-title"
    data-chapter="creator"
  >
    <div class="act-inner">
      <header class="act-head">
        <span class="section-folio act-folio" aria-hidden="true">{{ CREATOR.chapter }}</span>
        <h2 class="act-umbrella">{{ META.title }}</h2>
        <p class="act-head__eyebrow">{{ CREATOR.eyebrow }}</p>
        <h3 id="creator-title" class="act-head__title">{{ CREATOR.title }}</h3>
        <RichText class="act-head__lead" :html="CREATOR.leadHtml" />
      </header>

      <PaperCard
        as="figure"
        :id="CREATOR.testimony.anchor"
        class="testimony"
        tone="evidence"
      >
        <Pin3D class="testimony__pin pin-3d--pin-top" size="md" />

        <figcaption class="testimony__head">
          <span class="testimony__name">{{ CREATOR.testimony.name }}</span>
          <span class="testimony__meta">{{ CREATOR.testimony.meta }}</span>
        </figcaption>
        <blockquote class="testimony__quote">
          <RichText :html="CREATOR.testimony.quoteHtml" />
        </blockquote>
      </PaperCard>

      <div :id="CREATOR.salary.anchor" class="viz">
        <h4 class="viz__title">{{ CREATOR.salary.title }}</h4>
        <div class="salary-sheet">
          <Pin3D class="salary-sheet__pin pin-3d--pin-top" size="sm" />
          <SalaryBars />
        </div>
        <RichText class="viz__note" :html="CREATOR.salary.noteHtml" />
      </div>

      <RichText class="act-bridge" :html="CREATOR.bridge.html" />

      <div :id="CREATOR.industryScale.anchor" class="viz">
        <span
          :id="CREATOR.industryScale.alias"
          class="anchor-alias"
          aria-hidden="true"
        ></span>
        <h4 class="viz__title">{{ CREATOR.industryScale.title }}</h4>
        <IndustryScaleChart />
      </div>

      <div :id="CREATOR.jobs.anchor" class="viz">
        <h4 class="viz__title">{{ CREATOR.jobs.title }}</h4>
        <div class="chart-frame">
          <JobsChart />
        </div>
        <RichText class="viz__note" :html="CREATOR.jobs.noteHtml" />
      </div>

      <div :id="CREATOR.scriptQuote.anchor" class="viz">
        <span
          :id="CREATOR.scriptQuote.alias"
          class="anchor-alias"
          aria-hidden="true"
        ></span>
        <h4 class="viz__title">{{ CREATOR.scriptQuote.title }}</h4>
        <ScriptQuoteChart />
      </div>

      <div :id="CREATOR.scriptGuarantee.anchor" class="viz">
        <span
          :id="CREATOR.scriptGuarantee.alias"
          class="anchor-alias"
          aria-hidden="true"
        ></span>
        <h4 class="viz__title">{{ CREATOR.scriptGuarantee.title }}</h4>
        <ScriptGuaranteeChart />
      </div>

      <div :id="CREATOR.jobPrices.anchor" class="viz">
        <span :id="CREATOR.jobPrices.alias" class="anchor-alias" aria-hidden="true"></span>
        <h4 class="viz__title">{{ CREATOR.jobPrices.title }}</h4>
        <JobPriceComparison />
        <RichText class="viz__note" :html="CREATOR.jobPrices.noteHtml" />
        <p class="viz__source">{{ CREATOR.jobPrices.source }}</p>
      </div>

      <div :id="CREATOR.editorQuote.anchor" class="viz">
        <span
          :id="CREATOR.editorQuote.alias"
          class="anchor-alias"
          aria-hidden="true"
        ></span>
        <h4 class="viz__title">{{ CREATOR.editorQuote.title }}</h4>
        <EditorQuoteChart />
      </div>

      <div :id="CREATOR.scriptRange.anchor" class="viz">
        <span
          :id="CREATOR.scriptRange.alias"
          class="anchor-alias"
          aria-hidden="true"
        ></span>
        <h4 class="viz__title">{{ CREATOR.scriptRange.title }}</h4>
        <ScriptRangeChart />
      </div>

      <div :id="CREATOR.hiringSkills.anchor" class="viz">
        <span
          :id="CREATOR.hiringSkills.alias"
          class="anchor-alias"
          aria-hidden="true"
        ></span>
        <h4 class="viz__title">{{ CREATOR.hiringSkills.title }}</h4>
        <HiringSkillsChart />
      </div>

      <div class="calligraphy">
        <RichText class="calligraphy__text" :html="CREATOR.calligraphy.html" />
      </div>

      <!-- 静态阅读保留原推进件；幕式舞台由 SceneFooter 统一推进并隐藏 -->
      <PinBar group="creator" :evidence-label="CREATOR.pinbar.value" />

      <a class="next-lead" :href="nextHref">
        <span class="next-lead__kicker">{{ CREATOR.nextLead.kicker }}</span>
        <RichText class="next-lead__body" :html="CREATOR.nextLead.html" />
        <span class="next-lead__go">{{ CREATOR.nextLead.go }}</span>
      </a>
    </div>
  </section>
</template>

<style scoped>
html[data-scene-mode="1"] .creator-act {
  padding-top: clamp(2.75rem, 7vh, 4.5rem);
  padding-bottom: clamp(2.5rem, 7vh, 4rem);
}

.creator-act {
  min-width: 0;
}

.act-inner {
  display: flex;
  width: min(100%, var(--content-max));
  flex-direction: column;
  gap: clamp(2.2rem, 4.2vw, 3.6rem);
  min-width: 0;
  margin-inline: auto;
}

.testimony,
.viz {
  scroll-margin-top: 2.5rem;
}

/* ============================================================
   子幕头
   ============================================================ */

.act-head {
  position: relative;
  padding-left: clamp(0rem, 1.2vw, 0.9rem);
}

/* 右上角大号章节编号：位置/字号/透明度沿用全局 .section-folio，
   其余子元素抬到它上层，避免数字压字。 */
.act-head > :not(.act-folio) {
  position: relative;
  z-index: 1;
}

/* 章级伞标题：只做小号次要行，不抢子幕 H3。 */
.act-umbrella {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  margin-bottom: var(--space-3);
  color: var(--ink-dim);
  font-family: var(--font-serif);
  font-size: var(--text-sm);
  font-weight: 400;
  letter-spacing: 0.08em;
  line-height: 1.6;
  text-wrap: pretty;
  overflow-wrap: anywhere;
}

.act-umbrella::before {
  content: "";
  flex: 0 0 auto;
  width: clamp(1.2rem, 3vw, 2.2rem);
  height: 1px;
  background: currentColor;
  opacity: 0.5;
}

.act-head__eyebrow {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  color: var(--alert);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: var(--tracking-wider);
  line-height: 1.5;
}

.act-head__eyebrow::before {
  content: "";
  flex: 0 0 auto;
  width: clamp(1.4rem, 4vw, 2.6rem);
  height: 1px;
  background: var(--alert);
  opacity: 0.62;
}

.act-head__title {
  max-width: 100%;
  margin-top: var(--space-3);
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.45rem, 1.08rem + 1.5vw, 2.1rem);
  font-weight: 600;
  letter-spacing: -0.01em;
  line-height: 1.38;
  word-break: keep-all;
  overflow-wrap: anywhere;
  text-wrap: balance;
}

.act-head__lead {
  max-width: 44rem;
  margin-top: var(--space-4);
  color: var(--ink-dim);
  font-size: var(--text-md);
  line-height: 1.9;
}

.act-head__lead :deep(b) {
  color: var(--ink);
}

/* ============================================================
   子幕过渡：从个体创作者转向整个行业
   ============================================================ */

.act-bridge {
  max-width: 46rem;
  padding-left: clamp(0.95rem, 2.4vw, 1.4rem);
  border-left: 2px solid color-mix(in srgb, var(--gold) 58%, transparent);
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.02rem, 0.96rem + 0.22vw, 1.12rem);
  line-height: 2.05;
  text-wrap: pretty;
  overflow-wrap: anywhere;
}

.act-bridge :deep(b) {
  color: color-mix(in srgb, var(--gold) 82%, var(--ink));
}

/* ============================================================
   人证 · 立体档案卡
   ============================================================ */

.testimony {
  position: relative;
  max-width: 54rem;
  margin-left: auto;
  padding: clamp(1.35rem, 3vw, 2.2rem) clamp(1.15rem, 3vw, 2.3rem);
  border-left: 3px solid var(--alert);
}

.testimony__pin {
  z-index: 4;
}

.testimony__head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.45rem 1.1rem;
  padding-bottom: 0.8rem;
  border-bottom: 1px solid color-mix(in srgb, var(--line) 70%, transparent);
}

.testimony__name {
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.25rem, 1rem + 1.2vw, 1.6rem);
  font-weight: 600;
  letter-spacing: 0.08em;
  line-height: 1.4;
}

.testimony__meta {
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.06em;
  line-height: 1.6;
}

.testimony__quote {
  position: relative;
  margin-top: var(--space-4);
  color: var(--ink);
  font-size: clamp(1rem, 0.94rem + 0.2vw, 1.12rem);
  line-height: 2.05;
  overflow-wrap: anywhere;
}

/* ============================================================
   数据块
   ============================================================ */

.viz {
  position: relative;
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 0.85rem;
}

/* 证据块的语义锚点：ev4x 之外再保留一个稳定的英文别名锚点。 */
.anchor-alias {
  position: absolute;
  top: 0;
  left: 0;
  width: 1px;
  height: 1px;
  overflow: hidden;
  scroll-margin-top: 2.5rem;
  pointer-events: none;
}

.viz__title {
  position: relative;
  padding-left: 0.9rem;
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.02rem, 0.96rem + 0.25vw, 1.3rem);
  font-weight: 600;
  line-height: 1.6;
  text-wrap: pretty;
}

.viz__title::before {
  content: "";
  position: absolute;
  top: 0.36em;
  bottom: 0.36em;
  left: 0;
  width: 3px;
  background: var(--accent);
}

.salary-sheet {
  position: relative;
  padding: clamp(1.25rem, 3vw, 2rem) clamp(0.9rem, 3vw, 2rem)
    clamp(1.35rem, 3vw, 1.8rem);
  border: 1px solid var(--line);
  border-radius: var(--radius-card);
  background:
    repeating-linear-gradient(
      180deg,
      transparent 0 2.4rem,
      color-mix(in srgb, var(--line) 50%, transparent) 2.4rem calc(2.4rem + 1px)
    ),
    linear-gradient(
      180deg,
      var(--paper),
      color-mix(in srgb, var(--paper-2) 72%, var(--paper))
    );
  box-shadow: var(--shadow-1);
}

.salary-sheet__pin {
  z-index: 4;
}

.salary-sheet::before {
  content: "";
  position: absolute;
  inset: 0 0 auto;
  height: 0.7rem;
  border-radius: var(--radius-card) var(--radius-card) 0 0;
  background: repeating-linear-gradient(
    90deg,
    color-mix(in srgb, var(--gold) 46%, transparent) 0 1px,
    transparent 1px 1.45rem
  );
  opacity: 0.55;
  pointer-events: none;
}

.salary-sheet :deep(.salary-bars) {
  margin-top: 0.55rem;
}

.chart-frame {
  position: relative;
  padding: clamp(0.5rem, 1.6vw, 0.9rem);
  border-radius: var(--radius-card);
  overflow: hidden;
}

.chart-frame::before,
.chart-frame::after {
  content: "";
  position: absolute;
  z-index: 2;
  width: 0.7rem;
  height: 0.7rem;
  border-color: color-mix(in srgb, var(--gold) 72%, transparent);
  border-style: solid;
  opacity: 0.7;
  pointer-events: none;
}

.chart-frame::before {
  top: 0;
  left: 0;
  border-width: 1px 0 0 1px;
  border-radius: var(--radius-xs) 0 0 0;
}

.chart-frame::after {
  right: 0;
  bottom: 0;
  border-width: 0 1px 1px 0;
  border-radius: 0 0 var(--radius-xs) 0;
}

.viz__note {
  max-width: 52rem;
  color: var(--ink-dim);
  font-size: var(--text-sm);
  line-height: 1.9;
}

.viz__note :deep(b) {
  color: var(--ink);
}

.viz__source {
  max-width: 52rem;
  margin-top: -0.1rem;
  color: color-mix(in srgb, var(--ink-faint) 92%, var(--ink-dim));
  font-family: var(--font-mono);
  font-size: 0.62rem;
  letter-spacing: 0.03em;
  line-height: 1.8;
  text-wrap: pretty;
  overflow-wrap: anywhere;
}

/* ============================================================
   C2 自包含图表的集成
   3-6 ~ 3-9 的编号标题由本幕统一渲染；C2 组件内部自带的同名
   h4 在这里隐藏，避免同一张图出现两行标题。若 C2 后续自行
   移除内部标题，以下选择器自然失效，不影响布局。
   ============================================================ */

.act-inner .viz :deep(.job-price__head),
.act-inner .viz :deep(.editor-quote__head),
.act-inner .viz :deep(.script-range__head),
.act-inner .viz :deep(.hiring-skills__title) {
  display: none;
}

/* ============================================================
   Calligraphy
   ============================================================ */

.calligraphy {
  position: relative;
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

.calligraphy::before,
.calligraphy::after {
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

.calligraphy::before {
  top: -0.28rem;
}

.calligraphy::after {
  bottom: -0.28rem;
}

.calligraphy__text {
  color: var(--ink);
  font-family: var(--font-kai);
  font-size: clamp(1.2rem, 1rem + 1.3vw, 1.7rem);
  line-height: 1.95;
  letter-spacing: 0.04em;
  text-wrap: balance;
}

/* ============================================================
   静态阅读的旧推进件（scene mode 由 SceneStage 隐藏）
   ============================================================ */

.act-inner > .pinbar {
  margin-top: 0;
}

.next-lead {
  position: relative;
  display: flex;
  max-width: 54rem;
  flex-direction: column;
  gap: 0.75rem;
  /* 静态阅读没有舞台对齐基准，线索指向卡必须相对正文列居中；
     scene 模式由 SceneStage 隐藏该旧推进件，不受影响。 */
  margin-inline: auto;
  padding: clamp(1.35rem, 3vw, 2.2rem) clamp(1.15rem, 3vw, 2.2rem);
  border: 1px solid color-mix(in srgb, var(--gold) 36%, var(--line));
  border-radius: var(--radius-card);
  background:
    repeating-linear-gradient(
      135deg,
      transparent 0 10px,
      color-mix(in srgb, var(--line) 26%, transparent) 10px 11px
    ),
    color-mix(in srgb, var(--paper) 82%, transparent);
  color: var(--ink);
  text-decoration: none;
  transition:
    border-color var(--duration-fast) var(--ease-out),
    transform var(--duration-fast) var(--ease-out);
}

.next-lead::before {
  content: "";
  position: absolute;
  top: 0;
  left: clamp(1.15rem, 3vw, 2.2rem);
  width: clamp(2.6rem, 7vw, 4.2rem);
  height: 0.5rem;
  background: color-mix(in srgb, var(--gold) 52%, transparent);
  opacity: 0.55;
}

.next-lead:hover {
  border-color: var(--accent);
  transform: translateY(-2px);
}

.next-lead__kicker {
  color: var(--accent);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.14em;
  line-height: 1.6;
}

.next-lead__body {
  color: var(--ink);
  font-size: var(--text-base);
  line-height: 1.95;
}

.next-lead__body :deep(b) {
  color: color-mix(in srgb, var(--alert) 74%, var(--ink));
}

.next-lead__go {
  display: inline-flex;
  align-self: flex-start;
  align-items: center;
  gap: 0.4rem;
  margin-top: 0.15rem;
  padding: 0.45rem 0;
  border-bottom: 1px solid var(--accent);
  color: var(--accent);
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  letter-spacing: 0.05em;
  line-height: 1.5;
}

.next-lead:hover .next-lead__go {
  border-bottom-color: var(--gold);
  color: var(--ink);
}

/* ============================================================
   小屏
   ============================================================ */

@media (max-width: 899px) {
  html[data-scene-mode="1"] .creator-act {
    padding-top: clamp(2.25rem, 6vh, 3.5rem);
    padding-bottom: clamp(2rem, 6vh, 3rem);
  }

  .creator-act {
    scroll-margin-top: calc(var(--mobile-bar-height) + 1.5rem);
  }

  .testimony,
  .viz,
  .anchor-alias {
    scroll-margin-top: calc(var(--mobile-bar-height) + 1rem);
  }
}

@media (max-width: 640px) {
  .testimony {
    margin-left: 0;
  }

  .next-lead {
    margin-inline: 0;
  }

  .viz__title {
    font-size: 0.98rem;
  }
}
</style>
