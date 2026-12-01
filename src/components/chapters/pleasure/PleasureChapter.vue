<script setup>
import { computed } from 'vue'
import SectionHead from '@/components/ui/SectionHead.vue'
import PinBar from '@/components/layout/PinBar.vue'
import PaperCard from '@/components/design/PaperCard.vue'
import Pin3D from '@/components/design/Pin3D.vue'
import Stamp3D from '@/components/design/Stamp3D.vue'
import GenreStructChart from '@/components/charts/GenreStructChart.vue'
import GenreSupplyChart from '@/components/charts/GenreSupplyChart.vue'
import ScissorsChart from '@/components/charts/ScissorsChart.vue'
import {
  EVIDENCE_21,
  EVIDENCE_22,
  META,
  NEXT_LEAD,
  PINBAR,
  TESTIMONY,
} from '@/data/chapters/pleasure.js'

/**
 * 03 复制的爽感：逐渐倦怠的观众
 * ------------------------------------------------------------
 * 张阿姨口供 → 证物 2-1（题材结构 / 供给集中 / 供需对照）→
 * 证物 2-2（剪刀图 / 平台自认 / 艾媒调查）。
 * 幕式舞台下正文直接渲染，只有图题、注释与统计块；旧 pinbar / next-lead
 * 只在静态阅读中保留，幕式舞台由 SceneFooter（pleasure → creator）接管，
 * 本组件不再创建 ScrollTrigger。
 */

/* ------------------------------------------------------------------ */
/* 富文本白名单（b / strong / br / em / i / span / a）                 */
/* ------------------------------------------------------------------ */

const RICH_TAGS = new Set(['B', 'STRONG', 'I', 'EM', 'BR', 'SPAN', 'A'])
const RICH_ATTRS = new Set(['href', 'target', 'rel', 'class'])

function sanitizeRich(html) {
  if (typeof document === 'undefined' || html == null) return ''
  const template = document.createElement('template')
  template.innerHTML = String(html)

  template.content.querySelectorAll('*').forEach((node) => {
    if (!RICH_TAGS.has(node.tagName)) {
      node.replaceWith(...node.childNodes)
      return
    }
    for (const attr of Array.from(node.attributes)) {
      if (!RICH_ATTRS.has(attr.name.toLowerCase())) node.removeAttribute(attr.name)
    }
    if (node.tagName === 'A') {
      node.setAttribute('target', '_blank')
      node.setAttribute('rel', 'noopener noreferrer')
    }
  })

  return template.innerHTML
}

const safeLead = computed(() => sanitizeRich(META.leadHtml))
const safeConcl21 = computed(() => sanitizeRich(EVIDENCE_21.conclusionHtml))
const safeConcl22 = computed(() => sanitizeRich(EVIDENCE_22.conclusionHtml))
const safePlatform = computed(() => sanitizeRich(EVIDENCE_22.platform.html))
const safeNextLead = computed(() => sanitizeRich(NEXT_LEAD.html))

/* 旧线索指向：仅静态阅读可见；子幕锚点已存在时优先落到 #creator。 */
const nextHref = computed(() =>
  NEXT_LEAD.anchor ? `#${NEXT_LEAD.anchor}` : NEXT_LEAD.href,
)

/* ------------------------------------------------------------------ */
/* 图表组件映射（option 由 CHARTS 维护，不在这里生成）                 */
/* ------------------------------------------------------------------ */

const CHART_COMPONENTS = {
  chartGenreStruct: GenreStructChart,
  chartGenreSupply: GenreSupplyChart,
  chartScissors: ScissorsChart,
}

function chartComponent(chartId) {
  return CHART_COMPONENTS[chartId] || null
}
</script>

<template>
  <section
    id="pleasure"
    class="chapter pleasure"
    aria-labelledby="pleasure-title"
    data-chapter="pleasure"
  >
    <SectionHead
      heading-id="pleasure-title"
      :no="META.chapter"
      :kicker="META.eyebrow"
      :title="META.title"
    />

    <div class="chapter-body pleasure__body">
      <div v-if="META.leadHtml" class="pleasure-intro">
        <!-- eslint-disable-next-line vue/no-v-html -->
        <p class="pleasure-lead" v-html="safeLead"></p>
      </div>

      <!-- 人证 No.01 -->
      <PaperCard
        as="figure"
        :id="TESTIMONY.id"
        class="pleasure-testimony"
        tone="paper"
      >
        <Stamp3D class="wax-seal--corner" tone="wax" size="sm" />

        <div class="pleasure-testimony__head">
          <span class="pleasure-testimony__name">
            {{ TESTIMONY.name }}
            <b class="pleasure-testimony__meta">{{ TESTIMONY.meta }}</b>
          </span>
        </div>
        <blockquote class="pleasure-testimony__quote">{{ TESTIMONY.quote }}</blockquote>
        <figcaption class="pleasure-testimony__note">{{ TESTIMONY.note }}</figcaption>
      </PaperCard>

      <!-- 证物 2-1 -->
      <PaperCard
        as="section"
        :id="EVIDENCE_21.id"
        class="pleasure-viz"
        tone="paper"
        :aria-labelledby="`${EVIDENCE_21.id}-title`"
      >
        <Pin3D class="pleasure-viz__pin pin-3d--pin-top" size="lg" />

        <h3 :id="`${EVIDENCE_21.id}-title`" class="pleasure-viz__title">
          {{ EVIDENCE_21.title }}
        </h3>

        <article
          v-for="chart in EVIDENCE_21.charts"
          :key="chart.id"
          class="pleasure-g3"
        >
          <h4 class="pleasure-g3__title">
            <span class="pleasure-g3__no" aria-hidden="true">{{ chart.no }}</span>
            {{ chart.title }}
          </h4>

          <template v-if="chart.chartId">
            <div class="pleasure-g3__chart">
              <component :is="chartComponent(chart.chartId)" v-if="chartComponent(chart.chartId)" />
            </div>
            <p class="pleasure-g3__cap">{{ chart.cap }}</p>
          </template>

          <!-- ③ 供需对照：纯 CSS 对照条 -->
          <div v-else class="pleasure-sd">
            <div class="pleasure-sd__col">
              <span class="pleasure-sd__tag">{{ chart.supply.tag }}</span>
              <p class="pleasure-sd__big">
                {{ chart.supply.big }}<small>{{ chart.supply.unit }}</small>
              </p>
              <p class="pleasure-sd__note">{{ chart.supply.note }}</p>
            </div>

            <div class="pleasure-sd__vs" aria-hidden="true">{{ chart.vs }}</div>

            <div class="pleasure-sd__col">
              <span class="pleasure-sd__tag">{{ chart.demand.tag }}</span>
              <ul class="pleasure-sd__rows">
                <li
                  v-for="row in chart.demand.rows"
                  :key="row.label"
                  class="pleasure-sd__row"
                >
                  <span class="pleasure-sd__row-label">{{ row.label }}</span>
                  <span class="pleasure-sd__track" aria-hidden="true">
                    <span
                      class="pleasure-sd__bar"
                      :class="`is-${row.bar}`"
                      :style="{ width: `${row.width}%` }"
                    ></span>
                  </span>
                  <em class="pleasure-sd__row-value">{{ row.value }}</em>
                </li>
              </ul>
              <p class="pleasure-sd__note">{{ chart.demand.note }}</p>
            </div>
          </div>
        </article>

        <!-- eslint-disable-next-line vue/no-v-html -->
        <p class="pleasure-viz__concl" v-html="safeConcl21"></p>
      </PaperCard>

      <!-- 证物 2-2 -->
      <PaperCard
        as="section"
        :id="EVIDENCE_22.id"
        class="pleasure-viz"
        tone="paper"
        :aria-labelledby="`${EVIDENCE_22.id}-title`"
      >
        <Pin3D class="pleasure-viz__pin pin-3d--pin-top" size="lg" />

        <h3 :id="`${EVIDENCE_22.id}-title`" class="pleasure-viz__title">
          {{ EVIDENCE_22.title }}
        </h3>

        <div class="pleasure-g3__chart pleasure-g3__chart--solo">
          <ScissorsChart />
        </div>
        <p class="pleasure-g3__cap">{{ EVIDENCE_22.cap }}</p>

        <div class="pleasure-plat">
          <span class="pleasure-plat__tag">{{ EVIDENCE_22.platform.tag }}</span>
          <div class="pleasure-plat__body">
            <!-- eslint-disable-next-line vue/no-v-html -->
            <p class="pleasure-plat__txt" v-html="safePlatform"></p>
            <p v-if="EVIDENCE_22.platform.question" class="pleasure-plat__txt">
              {{ EVIDENCE_22.platform.question }}
            </p>
          </div>
        </div>

        <!-- eslint-disable-next-line vue/no-v-html -->
        <p class="pleasure-viz__concl pleasure-viz__concl--scis" v-html="safeConcl22"></p>
      </PaperCard>

      <!-- 静态阅读保留原推进件；幕式舞台由 SceneFooter 统一推进并隐藏 -->
      <PinBar group="pleasure" :evidence-label="PINBAR.value" />

      <a class="pleasure-next" :href="nextHref">
        <span class="pleasure-next__kicker">{{ NEXT_LEAD.kicker }}</span>
        <!-- eslint-disable-next-line vue/no-v-html -->
        <p class="pleasure-next__txt" v-html="safeNextLead"></p>
        <span class="pleasure-next__go">{{ NEXT_LEAD.go }}</span>
      </a>
    </div>
  </section>
</template>

<style scoped>
html[data-scene-mode="1"] .pleasure {
  padding-top: clamp(2.75rem, 7vh, 4.5rem);
  padding-bottom: clamp(2.5rem, 7vh, 4rem);
}

.pleasure__body {
  min-width: 0;
}

.pleasure__body > * + * {
  margin-top: clamp(2.25rem, 4vw, 3.25rem);
}

/* ============================================================
   章节头：富文本导语
   ============================================================ */

.section-head {
  margin-bottom: clamp(1.35rem, 2.6vw, 1.95rem);
}

.pleasure-intro {
  width: min(100%, 58rem);
  margin-inline: auto;
  padding-left: clamp(0.9rem, 2.4vw, 1.45rem);
  border-left: 2px solid color-mix(in srgb, var(--alert) 44%, transparent);
}

.pleasure-lead {
  max-width: 46rem;
  color: var(--ink-dim);
  font-size: var(--text-md);
  line-height: 1.9;
  overflow-wrap: anywhere;
}

.pleasure-lead :deep(b),
.pleasure-lead :deep(strong) {
  color: var(--ink);
}

.pleasure-lead :deep(.lead-big) {
  font-size: 1.14em;
  letter-spacing: 0.01em;
}

/* ============================================================
   人证 No.01 · 张阿姨（口供纸）
   ============================================================ */

.pleasure-testimony {
  position: relative;
  max-width: 58rem;
  margin-inline: auto;
  padding: clamp(1.4rem, 3.2vw, 2.2rem) clamp(1.2rem, 3.4vw, 2.4rem);
  border-left: 3px solid var(--alert);
  scroll-margin-top: clamp(4.5rem, 12vh, 7rem);
}

.pleasure-testimony__head {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.4rem 0.9rem;
  padding-right: clamp(2.6rem, 6vw, 3.6rem);
}

.pleasure-testimony__name {
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: var(--text-lg);
  font-weight: 600;
  letter-spacing: 0.06em;
  line-height: 1.5;
}

.pleasure-testimony__meta {
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: 400;
  letter-spacing: 0.08em;
}

.pleasure-testimony__quote {
  position: relative;
  margin-top: var(--space-4);
  padding-left: clamp(1.6rem, 3vw, 2.4rem);
  color: var(--ink);
  font-family: var(--font-kai);
  font-size: clamp(1.05rem, 0.96rem + 0.55vw, 1.32rem);
  letter-spacing: 0.015em;
  line-height: 2;
  overflow-wrap: anywhere;
}

.pleasure-testimony__quote::before {
  content: "「";
  position: absolute;
  top: -0.38em;
  left: 0;
  color: var(--alert);
  font-family: var(--font-kai);
  font-size: clamp(2rem, 3.2vw, 2.7rem);
  line-height: 1;
  opacity: 0.72;
}

.pleasure-testimony__note {
  position: relative;
  margin-top: clamp(1rem, 2vw, 1.4rem);
  padding-top: var(--space-3);
  border-top: 1px dashed color-mix(in srgb, var(--alert) 24%, var(--line));
  color: var(--ink-dim);
  font-size: var(--text-sm);
  line-height: 1.9;
  overflow-wrap: anywhere;
}

/* ============================================================
   可视化块（证物 2-1 / 2-2）
   ============================================================ */

.pleasure-viz {
  position: relative;
  max-width: 71rem;
  margin-inline: auto;
  padding: clamp(1.35rem, 3vw, 2.1rem) clamp(1rem, 3.2vw, 2.2rem)
    clamp(1.2rem, 2.8vw, 1.8rem);
  scroll-margin-top: clamp(4.5rem, 12vh, 7rem);
}

.pleasure-viz__pin {
  z-index: 4;
}

.pleasure-viz__title {
  position: relative;
  padding-left: 0.95rem;
  padding-bottom: var(--space-3);
  border-bottom: 1px dashed color-mix(in srgb, var(--gold) 26%, var(--line));
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.05rem, 0.98rem + 0.5vw, 1.3rem);
  font-weight: 600;
  letter-spacing: 0.03em;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.pleasure-viz__title::before {
  content: "";
  position: absolute;
  top: 0.3em;
  bottom: calc(var(--space-3) + 0.3em);
  left: 0;
  width: 3px;
  background: var(--gold);
  opacity: 0.8;
}

/* ---------- 2-1 的三块 ---------- */

.pleasure-g3 {
  margin-top: clamp(1.1rem, 2.4vw, 1.6rem);
  padding-top: clamp(1rem, 2vw, 1.35rem);
  border-top: 1px dashed color-mix(in srgb, var(--gold) 22%, var(--line));
}

.pleasure-g3:first-of-type {
  padding-top: 0;
  border-top: 0;
}

.pleasure-g3__title {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: 1.04rem;
  font-weight: 600;
  letter-spacing: 0.025em;
  line-height: 1.55;
}

.pleasure-g3__no {
  display: inline-grid;
  place-items: center;
  flex: 0 0 auto;
  width: 1.6rem;
  height: 1.6rem;
  border: 1px solid color-mix(in srgb, var(--gold) 48%, var(--line));
  border-radius: 50%;
  color: color-mix(in srgb, var(--gold) 84%, var(--ink));
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  line-height: 1;
}

.pleasure-g3__chart {
  margin-top: var(--space-3);
  padding: 0.35rem 0.25rem;
  border-radius: var(--radius-md);
  background: color-mix(in srgb, var(--bg-2) 34%, transparent);
  overflow: hidden;
}

.pleasure-g3__chart--solo {
  margin-top: var(--space-4);
}

.pleasure-g3__cap {
  max-width: 62rem;
  margin-top: var(--space-2);
  color: var(--ink-dim);
  font-size: var(--text-sm);
  line-height: 1.85;
  overflow-wrap: anywhere;
}

/* ---------- ③ 供需对照 ---------- */

.pleasure-sd {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1.35fr);
  gap: clamp(0.75rem, 2vw, 1.25rem);
  align-items: stretch;
  margin-top: var(--space-3);
}

.pleasure-sd__col {
  min-width: 0;
  padding: clamp(0.9rem, 2.2vw, 1.25rem);
  border: 1px solid color-mix(in srgb, var(--gold) 24%, var(--line));
  border-radius: var(--radius-md);
  background: color-mix(in srgb, var(--paper-2) 66%, transparent);
}

.pleasure-sd__tag {
  display: inline-block;
  padding: 0.16rem 0.5rem;
  border: 1px solid color-mix(in srgb, var(--gold) 38%, transparent);
  border-radius: var(--radius-tag);
  color: color-mix(in srgb, var(--gold) 76%, var(--ink));
  font-family: var(--font-mono);
  font-size: 0.625rem;
  letter-spacing: 0.14em;
  line-height: 1.6;
}

.pleasure-sd__big {
  margin-top: 0.55rem;
  color: var(--alert);
  font-family: var(--font-mono);
  font-size: clamp(1.9rem, 1.1rem + 2.4vw, 2.9rem);
  font-variant-numeric: tabular-nums;
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.1;
}

.pleasure-sd__big small {
  color: var(--ink-dim);
  font-size: 0.42em;
  letter-spacing: 0.04em;
}

.pleasure-sd__note {
  margin-top: 0.55rem;
  color: var(--ink-dim);
  font-size: var(--text-xs);
  line-height: 1.8;
  overflow-wrap: anywhere;
}

.pleasure-sd__vs {
  align-self: center;
  color: var(--ink-dim);
  font-family: var(--font-kai);
  font-size: var(--text-sm);
  letter-spacing: 0.3em;
  writing-mode: vertical-rl;
  line-height: 1;
}

.pleasure-sd__rows {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  margin-top: 0.7rem;
}

.pleasure-sd__row {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  min-width: 0;
}

.pleasure-sd__row-label {
  flex: 0 0 auto;
  width: 6.6rem;
  color: var(--ink-dim);
  font-size: var(--text-xs);
  line-height: 1.5;
}

.pleasure-sd__track {
  position: relative;
  flex: 1 1 auto;
  min-width: 2.5rem;
  height: 0.6rem;
  border: 1px solid color-mix(in srgb, var(--gold) 18%, var(--line));
  border-radius: var(--radius-pill);
  background: color-mix(in srgb, var(--ink) 8%, transparent);
  overflow: hidden;
}

.pleasure-sd__bar {
  display: block;
  height: 100%;
  border-radius: inherit;
  transition: width var(--duration-slow) var(--ease-out);
}

.pleasure-sd__bar.is-ai {
  background: linear-gradient(
    90deg,
    color-mix(in srgb, var(--alert) 62%, transparent),
    var(--alert)
  );
}

.pleasure-sd__bar.is-real {
  background: linear-gradient(
    90deg,
    color-mix(in srgb, var(--accent) 58%, transparent),
    var(--accent)
  );
}

.pleasure-sd__row-value {
  flex: 0 0 auto;
  color: var(--ink);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-style: normal;
  line-height: 1.5;
  white-space: nowrap;
}

/* ---------- 结论 / 平台自认 ---------- */

.pleasure-viz__concl {
  margin-top: clamp(1.2rem, 2.4vw, 1.6rem);
  padding: 0.9rem 1.05rem;
  border-left: 3px solid var(--alert);
  border-radius: var(--radius-md);
  background: color-mix(in srgb, var(--alert-soft) 52%, transparent);
  color: var(--ink);
  font-size: var(--text-md);
  line-height: 1.95;
  overflow-wrap: anywhere;
}

.pleasure-viz__concl :deep(b) {
  color: color-mix(in srgb, var(--alert) 74%, var(--ink));
}

.pleasure-viz__concl--scis :deep(b) {
  font-family: var(--font-mono);
  font-size: 1.06em;
}

.pleasure-plat {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 0.55rem 0.85rem;
  margin-top: clamp(1.1rem, 2.4vw, 1.5rem);
  padding: 0.9rem 1.05rem;
  border: 1px solid color-mix(in srgb, var(--alert) 28%, var(--line));
  border-left: 3px solid var(--alert);
  border-radius: var(--radius-md);
  background: color-mix(in srgb, var(--alert-soft) 40%, transparent);
}

.pleasure-plat__tag {
  flex: 0 0 auto;
  margin-top: 0.18rem;
  padding: 0.16rem 0.5rem;
  border: 1px solid var(--alert);
  border-radius: var(--radius-tag);
  color: var(--alert);
  font-family: var(--font-mono);
  font-size: 0.625rem;
  letter-spacing: 0.14em;
  line-height: 1.6;
}

.pleasure-plat__body {
  min-width: min(100%, 16rem);
  flex: 1 1 auto;
}

.pleasure-plat__txt {
  color: var(--ink);
  font-size: var(--text-base);
  line-height: 1.95;
  overflow-wrap: anywhere;
}

.pleasure-plat__txt + .pleasure-plat__txt {
  margin-top: 0.45rem;
}

.pleasure-plat__txt :deep(b) {
  color: var(--alert);
  font-family: var(--font-mono);
  font-size: 1.1em;
}

/* ============================================================
   静态阅读的旧推进件（scene mode 由 SceneStage 隐藏）
   ============================================================ */

.pleasure__body > .pinbar {
  margin-top: clamp(2.6rem, 4.4vw, 3.4rem);
}

.pleasure-next {
  display: block;
  max-width: 58rem;
  margin-inline: auto;
  padding: clamp(1.1rem, 2.8vw, 1.6rem) clamp(1.2rem, 3vw, 1.9rem);
  border: 1px solid var(--line);
  border-left: 3px solid var(--alert);
  border-radius: var(--radius-card);
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--paper-2) 74%, transparent), var(--paper));
  color: var(--ink);
  text-decoration: none;
  box-shadow: var(--shadow-1);
  transition:
    transform 0.35s var(--ease-out),
    border-color 0.35s var(--ease-out),
    box-shadow 0.35s var(--ease-out);
}

.pleasure-next:hover {
  border-left-color: var(--gold);
  box-shadow: var(--shadow-2);
  transform: translateX(4px);
}

.pleasure-next:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 3px;
}

.pleasure-next__kicker {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  color: color-mix(in srgb, var(--alert) 82%, var(--ink));
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.16em;
  line-height: 1.5;
}

.pleasure-next__kicker::before {
  content: "";
  flex: 0 0 auto;
  width: 0.42rem;
  height: 0.42rem;
  background: var(--alert);
  transform: rotate(45deg);
}

.pleasure-next__txt {
  margin-top: 0.6rem;
  color: var(--ink);
  font-size: var(--text-base);
  line-height: 1.95;
  overflow-wrap: anywhere;
}

.pleasure-next__txt :deep(b) {
  color: color-mix(in srgb, var(--alert) 78%, var(--ink));
}

.pleasure-next__go {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  margin-top: 0.75rem;
  color: color-mix(in srgb, var(--gold) 80%, var(--ink));
  font-family: var(--font-serif);
  font-size: var(--text-sm);
  letter-spacing: 0.08em;
  line-height: 1.5;
}

.pleasure-next__go::after {
  content: "";
  width: 1.6rem;
  height: 1px;
  background: var(--gold);
}

/* ============================================================
   响应式
   ============================================================ */

@media (max-width: 899px) {
  html[data-scene-mode="1"] .pleasure {
    padding-top: clamp(2.25rem, 6vh, 3.5rem);
    padding-bottom: clamp(2rem, 6vh, 3rem);
  }

  .pleasure__body > * + * {
    margin-top: clamp(1.9rem, 4.5vw, 2.6rem);
  }

  .pleasure-viz {
    padding-inline: clamp(0.9rem, 4vw, 1.4rem);
  }
}

@media (max-width: 820px) {
  .pleasure-sd {
    grid-template-columns: 1fr;
  }

  .pleasure-sd__vs {
    justify-self: center;
    writing-mode: horizontal-tb;
    letter-spacing: 0.2em;
    line-height: 1.2;
  }
}

@media (max-width: 640px) {
  .pleasure-testimony {
    padding: 1.1rem 1rem 1.15rem;
  }

  .pleasure-testimony__head {
    padding-right: 2.4rem;
  }

  .pleasure-testimony__quote {
    padding-left: 1.5rem;
  }

  .pleasure-g3__title {
    font-size: 0.98rem;
    align-items: flex-start;
  }

  .pleasure-g3__no {
    width: 1.4rem;
    height: 1.4rem;
    margin-top: 0.1rem;
  }

  .pleasure-viz__title {
    font-size: 1rem;
    padding-left: 0.8rem;
  }

  .pleasure-viz__concl {
    font-size: var(--text-base);
  }

  .pleasure-plat {
    padding: 0.8rem 0.85rem;
  }

  .pleasure-sd__row-label {
    width: 6.1rem;
  }
}

@media (max-width: 430px) {
  .pleasure-sd__row {
    flex-wrap: wrap;
    gap: 0.35rem 0.55rem;
  }

  .pleasure-sd__track {
    flex: 1 1 100%;
    order: 3;
  }
}
</style>
