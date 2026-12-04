<script setup>
import { computed, ref } from 'vue'
import PinBar from '@/components/layout/PinBar.vue'
import SectionSubhead from '@/components/ui/SectionSubhead.vue'
import PaperCard from '@/components/design/PaperCard.vue'
import Pin3D from '@/components/design/Pin3D.vue'
import MarketChart from '@/components/charts/MarketChart.vue'
import RichText from '@/components/chapters/spring/RichText.vue'
import { CAPACITY, META } from '@/data/chapters/spring.js'
import { useSessionClock } from '@/composables/useSessionClock.js'

/**
 * 05 · 子幕二：狂飙的产能（原 ch1）。
 *
 * 计时改为 useSessionClock：从页面进入 / 刷新开始，而不是进入产能幕才开始。
 * elapsedSeconds 同时驱动时钟与整数“约 X 部”计数；不再创建自己的
 * setInterval / IntersectionObserver，也不再创建 ScrollTrigger pin。
 *
 * LIVE 舞台完全位于场景内部滚动流中，控制台首屏完整可见；
 * 计时器后接过渡句，再按 证物 4-1 指标表 → 4-2 speed steps →
 * 4-3 waffle 95/5 → 4-4 市场图 的顺序展开（锚点仍为 ev12/ev10/ev11/ev13）；
 * 结论 → calligraphy。旧 pinbar / next-lead 只在静态阅读中保留，
 * 幕式舞台由 SceneFooter 接管。
 */

const inPast = ref(false)

// 优先读取 CAPACITY.lead；旧数据仍可能只提供 leadHtml，保留兜底避免空引言。
const leadHtml = computed(() => CAPACITY.lead || CAPACITY.leadHtml || '')

const nextHref = computed(() =>
  CAPACITY.nextLead.anchor ? `#${CAPACITY.nextLead.anchor}` : CAPACITY.nextLead.href,
)

const { elapsedSeconds } = useSessionClock()

const clockText = computed(() => {
  const seconds = elapsedSeconds.value
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  return `${minutes} 分 ${String(rest).padStart(2, '0')} 秒`
})

const liveCount = computed(() =>
  Math.floor(elapsedSeconds.value * CAPACITY.live.perSecond),
)

const waffleCells = computed(() => {
  const total = CAPACITY.waffle.total
  const aiCount = inPast.value ? CAPACITY.waffle.back.ai : CAPACITY.waffle.ai
  const aiAtEnd = inPast.value

  return Array.from({ length: total }, (_, index) =>
    aiAtEnd ? index >= total - aiCount : index < aiCount,
  )
})

const waffleYear = computed(() =>
  inPast.value ? CAPACITY.waffle.back.year : CAPACITY.waffle.year,
)

const waffleLegendAi = computed(() =>
  inPast.value ? CAPACITY.waffle.back.legendAi : CAPACITY.waffle.legendAi,
)

const waffleLegendReal = computed(() =>
  inPast.value ? CAPACITY.waffle.back.legendReal : CAPACITY.waffle.legendReal,
)

const waffleButton = computed(() =>
  inPast.value ? CAPACITY.waffle.flashBack : CAPACITY.waffle.flash,
)

function toggleWaffle() {
  inPast.value = !inPast.value
}
</script>

<template>
  <section
    id="capacity"
    class="chapter spring-act capacity-act"
    aria-labelledby="capacity-title"
    data-chapter="capacity"
  >
    <div class="act-inner">
      <header class="act-head">
        <span class="section-folio act-folio" aria-hidden="true">{{ CAPACITY.chapter }}</span>
        <h2 id="capacity-title" class="act-umbrella">{{ META.title }}</h2>
        <p class="act-head__eyebrow">{{ CAPACITY.eyebrow }}</p>
        <RichText class="act-head__lead" :html="leadHtml" />
      </header>

      <SectionSubhead no="3.1" title="成本：单部从 30–50 万元压到 1.5–2 万元，约 1/20" />
      <SectionSubhead no="3.2" title="效率：周期从 20–30 天压到 7–14 天，约 1/3" />
      <SectionSubhead no="3.3" title="人力：团队从四五十人减到几人甚至 1 人，约 1/10" />

      <!-- 产能实况舞台：在场景内部滚动流中，不再 pin -->
      <section
        :id="CAPACITY.live.id"
        class="live-stage"
        aria-labelledby="live-tag"
      >
        <span class="live-stage__bg" aria-hidden="true"></span>

        <p id="live-tag" class="live-tag">
          <span class="live-dot" aria-hidden="true"></span>
          {{ CAPACITY.live.tag }}
        </p>

        <div class="live-console">
          <Pin3D class="live-console__pin pin-3d--pin-top" size="md" />
          <p class="live-line">
            <span class="live-line__prefix">{{ CAPACITY.live.line1Prefix }}</span>
            <b class="live-clock">{{ clockText }}</b>
          </p>
          <p class="live-line">
            <span class="live-line__prefix">{{ CAPACITY.live.line2Prefix }}</span>
            <b class="live-count">{{ liveCount }}</b>
            <span class="live-line__suffix">{{ CAPACITY.live.line2Suffix }}</span>
          </p>
          <p class="live-note">{{ CAPACITY.live.note }}</p>
        </div>

        <div class="live-ticks" aria-hidden="true"></div>
      </section>

      <!-- 过渡：从实时产能转向三项生产指标 -->
      <p v-if="CAPACITY.live.bridge" class="live-bridge">{{ CAPACITY.live.bridge }}</p>

      <!-- 证物 4-1：三项生产指标 -->
      <div :id="CAPACITY.metrics.anchor" class="viz">
        <h4 class="viz__title">{{ CAPACITY.metrics.title }}</h4>

        <PaperCard as="div" tone="paper" class="metrics-panel">
          <table class="metrics" :aria-label="CAPACITY.metrics.title">
            <thead>
              <tr>
                <th class="metrics__corner" scope="col"></th>
                <th
                  v-for="(header, index) in CAPACITY.metrics.headers.slice(1)"
                  :key="index"
                  scope="col"
                >
                  {{ header }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in CAPACITY.metrics.rows" :key="row.label">
                <th scope="row">{{ row.label }}</th>
                <td class="metrics__real" :data-label="CAPACITY.metrics.headers[1]">
                  <span class="metrics__real-value">{{ row.real }}</span>
                </td>
                <td class="metrics__ai" :data-label="CAPACITY.metrics.headers[2]">
                  {{ row.ai }}
                </td>
                <td class="metrics__drop" :data-label="CAPACITY.metrics.headers[3]">
                  <b class="metrics__ratio">≈ 1/{{ row.count }}</b>
                  <small class="metrics__fraction">{{ row.fraction }}</small>
                </td>
              </tr>
            </tbody>
          </table>
        </PaperCard>

        <p class="viz__note">{{ CAPACITY.metrics.note }}</p>
      </div>

      <!-- 证物 4-2：增速 -->
      <SectionSubhead no="3.4" title="产量：从一年 6 万部到日均上线 1300 部" />
      <div :id="CAPACITY.speed.anchor" class="viz">
        <h4 class="viz__title">{{ CAPACITY.speed.title }}</h4>
        <div class="speed">
          <template v-for="(step, index) in CAPACITY.speed.steps" :key="step.valueText">
            <div class="speed__step" :class="{ 'is-hot': step.hot }">
              <b class="speed__value">{{ step.valueText }}</b>
              <span class="speed__label">{{ step.label }}</span>
            </div>
            <span
              v-if="index < CAPACITY.speed.steps.length - 1"
              class="speed__arrow"
              aria-hidden="true"
            >→</span>
          </template>
        </div>
      </div>

      <!-- 证物 4-3：waffle 95 / 5 -->
      <SectionSubhead no="3.5" title="结构：每 100 部新微短剧，95 部出自 AI" />
      <div :id="CAPACITY.waffle.anchor" class="viz">
        <h4 class="viz__title">{{ CAPACITY.waffle.title }}</h4>

        <PaperCard as="div" tone="paper" class="waffle-panel">
          <p class="waffle-year" aria-live="polite">{{ waffleYear }}</p>

          <div class="waffle" role="img" :aria-label="CAPACITY.waffle.title">
            <i
              v-for="(isAi, index) in waffleCells"
              :key="index"
              :class="isAi ? 'is-ai' : 'is-real'"
              aria-hidden="true"
            ></i>
          </div>

          <p class="waffle-legend">
            <span class="waffle-legend__item">
              <i class="waffle-legend__dot waffle-legend__dot--ai" aria-hidden="true"></i>
              {{ waffleLegendAi }}
            </span>
            <span class="waffle-legend__item">
              <i class="waffle-legend__dot waffle-legend__dot--real" aria-hidden="true"></i>
              {{ waffleLegendReal }}
            </span>
          </p>

          <button
            type="button"
            class="waffle-flash"
            :aria-pressed="inPast"
            @click="toggleWaffle"
          >
            {{ waffleButton }}
          </button>
        </PaperCard>
      </div>

      <!-- 证物 4-4：市场规模 -->
      <SectionSubhead no="3.6" title="产业规模：市场破千亿元，用户从 5.76 亿到 6.96 亿" />
      <div :id="CAPACITY.market.anchor" class="viz">
        <h4 class="viz__title">{{ CAPACITY.market.title }}</h4>
        <div class="chart-frame">
          <MarketChart />
        </div>
      </div>

      <PaperCard as="div" tone="kraft" class="conclusion">
        <RichText :html="CAPACITY.conclusion.html" />
      </PaperCard>

      <div class="calligraphy">
        <RichText class="calligraphy__text" :html="CAPACITY.calligraphy.html" />
      </div>

      <!-- 静态阅读保留原推进件；幕式舞台由 SceneFooter 统一推进并隐藏 -->
      <PinBar group="capacity" :evidence-label="CAPACITY.pinbar.value" />

      <a class="next-lead" :href="nextHref">
        <span class="next-lead__kicker">{{ CAPACITY.nextLead.kicker }}</span>
        <RichText class="next-lead__body" :html="CAPACITY.nextLead.html" />
        <span class="next-lead__go">{{ CAPACITY.nextLead.go }}</span>
      </a>
    </div>
  </section>
</template>

<style scoped>
html[data-scene-mode="1"] .capacity-act {
  padding-top: clamp(2.5rem, 6.5vh, 4rem);
  padding-bottom: clamp(2.5rem, 7vh, 4rem);
}

.capacity-act {
  min-width: 0;
}

.act-inner {
  display: flex;
  width: min(100%, var(--content-max));
  flex-direction: column;
  gap: clamp(1.7rem, 3.2vw, 2.7rem);
  min-width: 0;
  margin-inline: auto;
}

.live-stage,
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

/* 章级伞标题：共同大标题，必须比子幕 H3 高一级（桌面与移动同一规则）。 */
.act-umbrella {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  margin-bottom: var(--space-3);
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.75rem, 1.3rem + 1.9vw, 2.5rem);
  font-weight: 600;
  letter-spacing: -0.01em;
  line-height: 1.35;
  text-wrap: balance;
  overflow-wrap: anywhere;
}

.act-umbrella::before {
  content: "";
  flex: 0 0 auto;
  width: clamp(1.6rem, 4vw, 2.6rem);
  height: 2px;
  background: var(--accent);
  opacity: 0.68;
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
   LIVE 舞台（场景内滚动流；控制台首屏完整可见）
   ============================================================ */

.live-stage {
  position: relative;
  display: flex;
  width: 100%;
  min-height: 0;
  flex-direction: column;
  align-items: center;
  gap: clamp(0.8rem, 1.9vh, 1.3rem);
  padding: clamp(1.4rem, 3.4vh, 2.35rem) var(--gutter);
  isolation: isolate;
}

/* 横向出血的背景层：不再被 pin 测量，负边距只留在这一层。 */
.live-stage__bg {
  position: absolute;
  inset: 0 calc(var(--gutter) * -1);
  z-index: 0;
  border-block: 1px solid color-mix(in srgb, var(--accent) 26%, var(--line));
  background:
    radial-gradient(ellipse 58% 46% at 50% 44%, var(--accent-soft), transparent 70%),
    repeating-linear-gradient(
      90deg,
      color-mix(in srgb, var(--line) 36%, transparent) 0 1px,
      transparent 1px 4.5rem
    ),
    repeating-linear-gradient(
      0deg,
      color-mix(in srgb, var(--line) 24%, transparent) 0 1px,
      transparent 1px 4.5rem
    ),
    linear-gradient(180deg, var(--bg-2), var(--bg));
  pointer-events: none;
}

/* 两侧的胶片孔 / 时间码纸带 */
.live-stage__bg::before,
.live-stage__bg::after {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  width: clamp(0.35rem, 0.8vw, 0.55rem);
  background: repeating-linear-gradient(
    180deg,
    color-mix(in srgb, var(--gold) 52%, transparent) 0 0.4rem,
    transparent 0.4rem 1.55rem
  );
  opacity: 0.32;
}

.live-stage__bg::before {
  left: clamp(0.6rem, 1.8vw, 1.5rem);
}

.live-stage__bg::after {
  right: clamp(0.6rem, 1.8vw, 1.5rem);
}

.live-tag {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.34rem 0.9rem;
  border: 1px solid color-mix(in srgb, var(--alert) 48%, var(--line));
  border-radius: var(--radius-pill);
  background: color-mix(in srgb, var(--bg) 52%, transparent);
  color: color-mix(in srgb, var(--alert) 72%, var(--ink));
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.18em;
  line-height: 1.4;
}

.live-dot {
  width: 0.42rem;
  height: 0.42rem;
  border-radius: 50%;
  background: var(--alert);
  animation: livePulse 2.2s ease-out infinite;
}

@keyframes livePulse {
  0% {
    box-shadow: 0 0 0 0 color-mix(in srgb, var(--alert) 42%, transparent);
  }

  70% {
    box-shadow: 0 0 0 0.45rem transparent;
  }

  100% {
    box-shadow: 0 0 0 0 transparent;
  }
}

.live-console {
  position: relative;
  z-index: 1;
  width: min(100%, 46rem);
  padding: clamp(1.3rem, 2.8vw, 2rem) clamp(1.1rem, 3.4vw, 2.5rem)
    clamp(1.15rem, 2.6vw, 1.8rem);
  border: 1px solid color-mix(in srgb, var(--accent) 36%, var(--line));
  border-radius: var(--radius-panel);
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--paper) 72%, transparent),
    color-mix(in srgb, var(--bg-2) 88%, transparent)
  );
  box-shadow: var(--shadow-2);
  text-align: center;
}

.live-console__pin {
  z-index: 5;
}

.live-console::before {
  content: "";
  position: absolute;
  inset: 0.45rem;
  border: 1px solid color-mix(in srgb, var(--line) 58%, transparent);
  border-radius: calc(var(--radius-panel) - 6px);
  pointer-events: none;
}

.live-console::after {
  content: "";
  position: absolute;
  inset: 0 0 auto;
  height: 2px;
  border-radius: var(--radius-pill) var(--radius-pill) 0 0;
  background: linear-gradient(90deg, transparent, var(--alert), transparent);
  opacity: 0.7;
}

.live-line {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: center;
  gap: 0.2rem 0.55rem;
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: clamp(0.76rem, 1.1vw, 0.86rem);
  letter-spacing: 0.06em;
  line-height: 1.75;
  overflow-wrap: anywhere;
}

.live-line + .live-line {
  margin-top: 0.45rem;
}

.live-clock,
.live-count {
  font-family: var(--font-mono);
  font-size: clamp(1.4rem, 3.4vw, 2.2rem);
  font-variant-numeric: tabular-nums;
  font-weight: 900;
  letter-spacing: 0.01em;
  line-height: 1.15;
}

.live-clock {
  color: var(--accent);
}

.live-count {
  color: var(--alert);
  text-shadow: 0 0 1.6rem var(--alert-soft);
}

.live-note {
  margin-top: clamp(0.7rem, 1.6vh, 1.1rem);
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  line-height: 1.75;
}

.live-ticks {
  position: relative;
  z-index: 1;
  width: min(100%, 46rem);
  height: 0.8rem;
  border-top: 1px solid color-mix(in srgb, var(--line) 64%, transparent);
  background: repeating-linear-gradient(
    90deg,
    color-mix(in srgb, var(--ink-dim) 55%, transparent) 0 1px,
    transparent 1px 1.7rem
  );
  opacity: 0.55;
}

/* ============================================================
   计时器下的过渡句（由实时计数转向三项生产指标）
   ============================================================ */

.live-bridge {
  position: relative;
  width: min(100%, 46rem);
  margin-inline: auto;
  padding: clamp(1.05rem, 2.7vw, 1.5rem) clamp(1.2rem, 4vw, 2.4rem);
  border-block: 1px solid color-mix(in srgb, var(--gold) 34%, var(--line));
  background:
    radial-gradient(
      ellipse 64% 120% at 50% 50%,
      color-mix(in srgb, var(--alert-soft) 54%, transparent),
      transparent 72%
    ),
    linear-gradient(
      90deg,
      transparent,
      color-mix(in srgb, var(--paper) 46%, transparent) 16% 84%,
      transparent
    );
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.15rem, 0.98rem + 0.85vw, 1.5rem);
  font-weight: 600;
  letter-spacing: 0.03em;
  line-height: 1.85;
  text-align: center;
  text-wrap: balance;
  overflow-wrap: anywhere;
}

.live-bridge::before {
  content: "";
  position: absolute;
  top: -0.23rem;
  left: 50%;
  width: 0.46rem;
  height: 0.46rem;
  margin-left: -0.23rem;
  border: 1px solid color-mix(in srgb, var(--gold) 72%, transparent);
  background: var(--bg);
  transform: rotate(45deg);
}

/* ============================================================
   通用数据块
   ============================================================ */

.viz {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 0.85rem;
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
  background: var(--alert);
}

.viz__note {
  max-width: 52rem;
  color: var(--ink-dim);
  font-size: var(--text-sm);
  line-height: 1.9;
}

/* ============================================================
   证物 4-2：增速阶梯
   ============================================================ */

.speed {
  display: flex;
  flex-wrap: wrap;
  align-items: stretch;
  justify-content: center;
  gap: 0.55rem;
}

.speed__step {
  display: flex;
  min-width: 0;
  max-width: 12rem;
  flex: 1 1 7.5rem;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: clamp(0.9rem, 2vw, 1.25rem) 0.6rem;
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background: color-mix(in srgb, var(--paper) 82%, transparent);
  text-align: center;
}

.speed__value {
  color: var(--accent);
  font-family: var(--font-mono);
  font-size: clamp(1.15rem, 2.5vw, 1.7rem);
  font-variant-numeric: tabular-nums;
  font-weight: 900;
  line-height: 1.1;
}

.speed__label {
  color: var(--ink-dim);
  font-size: var(--text-xs);
  line-height: 1.65;
}

.speed__arrow {
  align-self: center;
  color: color-mix(in srgb, var(--gold) 72%, transparent);
  font-family: var(--font-mono);
  font-size: 1rem;
}

.speed__step.is-hot {
  border-color: color-mix(in srgb, var(--alert) 55%, var(--line));
  background: color-mix(in srgb, var(--alert-soft) 68%, var(--paper));
}

.speed__step.is-hot .speed__value {
  color: var(--alert);
}

/* ============================================================
   证物 4-3：waffle（立体纸卡）
   ============================================================ */

.waffle-panel {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: clamp(1.2rem, 3vw, 2rem);
}

.waffle-year {
  color: var(--accent);
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  letter-spacing: 0.14em;
  line-height: 1.6;
  text-align: center;
}

.waffle {
  display: grid;
  width: 100%;
  max-width: 38rem;
  grid-template-columns: repeat(20, minmax(0, 1fr));
  gap: 3px;
  margin-inline: auto;
}

.waffle i {
  display: block;
  aspect-ratio: 1;
  border-radius: 2px;
  background: color-mix(in srgb, var(--line) 40%, transparent);
  transition:
    background-color 0.28s var(--ease-out),
    filter 0.28s var(--ease-out);
}

.waffle i.is-ai {
  background: linear-gradient(
    145deg,
    color-mix(in srgb, var(--alert) 82%, var(--ink)),
    var(--alert)
  );
}

.waffle i.is-real {
  background: color-mix(in srgb, var(--accent) 48%, var(--paper));
}

.waffle i:hover {
  filter: brightness(1.14);
}

.waffle-legend {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.45rem 1.4rem;
  color: var(--ink-dim);
  font-size: var(--text-sm);
  line-height: 1.7;
}

.waffle-legend__item {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
}

.waffle-legend__dot {
  display: inline-block;
  width: 0.62rem;
  height: 0.62rem;
  border-radius: 2px;
}

.waffle-legend__dot--ai {
  background: var(--alert);
}

.waffle-legend__dot--real {
  background: color-mix(in srgb, var(--accent) 62%, var(--paper));
}

.waffle-flash {
  align-self: center;
  padding: 0.55rem 1.2rem;
  border: 1px solid color-mix(in srgb, var(--gold) 55%, var(--line));
  border-radius: var(--radius-button);
  background: transparent;
  color: var(--gold);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.08em;
  line-height: 1.5;
  text-align: center;
  transition:
    border-color var(--duration-fast) var(--ease-out),
    color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out),
    transform var(--duration-fast) var(--ease-out);
}

.waffle-flash:hover {
  border-color: var(--alert);
  background: var(--alert-soft);
  color: var(--alert);
  transform: translateY(-1px);
}

/* ============================================================
   证物 4-1：指标表（立体纸卡）
   ============================================================ */

.metrics-panel {
  padding: clamp(1.1rem, 3vw, 2rem);
}

.metrics {
  width: 100%;
  max-width: 52rem;
  margin-inline: auto;
  border-collapse: collapse;
  color: var(--ink);
  font-size: var(--text-sm);
}

.metrics th,
.metrics td {
  padding: 0.95rem 0.7rem;
  border-bottom: 1px solid color-mix(in srgb, var(--line) 76%, transparent);
  text-align: center;
  vertical-align: middle;
}

.metrics thead th {
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: 400;
  letter-spacing: 0.08em;
  line-height: 1.6;
}

.metrics thead th:first-child,
.metrics tbody th {
  text-align: left;
}

.metrics tbody th {
  color: var(--ink);
  font-weight: 600;
  letter-spacing: 0.04em;
  line-height: 1.7;
}

.metrics tbody td {
  color: var(--ink-dim);
  line-height: 1.7;
}

.metrics tbody tr:last-child th,
.metrics tbody tr:last-child td {
  border-bottom: 0;
}

.metrics__real-value {
  text-decoration: line-through;
  text-decoration-color: color-mix(in srgb, var(--alert) 50%, transparent);
  text-decoration-thickness: 1.5px;
}

.metrics__ratio {
  display: block;
  color: var(--alert);
  font-family: var(--font-mono);
  font-size: clamp(1.05rem, 2vw, 1.35rem);
  font-variant-numeric: tabular-nums;
  font-weight: 900;
  line-height: 1.3;
  white-space: nowrap;
}

.metrics__fraction {
  display: block;
  margin-top: 0.15rem;
  color: var(--ink-dim);
  font-size: var(--text-xs);
  line-height: 1.5;
}

/* ============================================================
   证物 4-4 / 结论 / calligraphy
   ============================================================ */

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

.conclusion {
  max-width: 68rem;
  margin-inline: auto;
  padding: clamp(1.4rem, 3vw, 2rem) clamp(1rem, 3vw, 2rem);
  color: var(--ink);
  font-size: var(--text-md);
  line-height: 2;
  text-align: center;
}

/* 桌面端每一行都按数据里的 <br> 卡死，防止 Safari 等浏览器自动提前换行。 */
.conclusion :deep(p) {
  white-space: nowrap;
}

.conclusion :deep(b) {
  color: var(--alert);
}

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
   小屏 / 静态
   ============================================================ */

@media (max-width: 899px) {
  .conclusion :deep(p) {
    white-space: normal;
  }
  html[data-scene-mode="1"] .capacity-act {
    padding-top: clamp(2.25rem, 6vh, 3.5rem);
    padding-bottom: clamp(2rem, 6vh, 3rem);
  }

  .capacity-act {
    scroll-margin-top: calc(var(--mobile-bar-height) + 1.5rem);
  }

  .live-stage,
  .viz {
    scroll-margin-top: calc(var(--mobile-bar-height) + 1rem);
  }

  .live-stage {
    padding-block: clamp(1.25rem, 3vh, 2rem);
  }
}

@media (max-width: 720px) {
  .speed {
    flex-direction: column;
    align-items: stretch;
  }

  .speed__step {
    max-width: none;
  }

  .speed__arrow {
    align-self: center;
    transform: rotate(90deg);
  }
}

@media (max-width: 640px) {
  .waffle {
    grid-template-columns: repeat(10, minmax(0, 1fr));
  }

  .next-lead {
    margin-inline: 0;
  }

  .live-console {
    padding: 1.25rem 1rem 1.15rem;
  }

  .live-clock,
  .live-count {
    font-size: clamp(1.35rem, 6.5vw, 1.9rem);
  }

  .live-stage {
    padding-inline: var(--space-3);
  }

  /* 指标表改为两列卡片，避免窄屏横向滚动 */
  .metrics thead {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
  }

  .metrics,
  .metrics tbody,
  .metrics tr,
  .metrics th,
  .metrics td {
    display: block;
    width: 100%;
  }

  .metrics tbody tr {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 0.15rem 0.75rem;
    padding: 0.85rem 0;
    border-bottom: 1px solid color-mix(in srgb, var(--line) 76%, transparent);
  }

  .metrics tbody tr:last-child {
    border-bottom: 0;
  }

  .metrics tbody th {
    grid-column: 1 / -1;
    padding: 0 0 0.45rem;
    border-bottom: 0;
  }

  .metrics tbody td {
    padding: 0.15rem 0;
    border-bottom: 0;
    text-align: left;
  }

  .metrics tbody td::before {
    content: attr(data-label);
    display: block;
    margin-bottom: 0.2rem;
    color: var(--ink-dim);
    font-family: var(--font-mono);
    font-size: 0.625rem;
    letter-spacing: 0.06em;
    line-height: 1.5;
  }

  .metrics__drop {
    grid-column: 1 / -1;
    margin-top: 0.35rem;
  }

  .metrics__ratio {
    display: inline-block;
    margin-right: 0.4rem;
    font-size: 1.05rem;
  }

  .metrics__fraction {
    display: inline-block;
    margin-top: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .live-dot {
    animation: none;
  }

  .waffle i {
    transition: none;
  }
}
</style>
