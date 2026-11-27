<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import BoundaryEvidence from './BoundaryEvidence.vue'
import { sanitizeRich } from './richText.js'
import { CHASE } from '@/data/timeline.js'
import { useReducedMotion } from '@/composables/useReducedMotion.js'

/**
 * 证物 5-1 · 规则追赶图（CHASE）
 *
 * 还原 3.0 HTML「规则一直在追赶」的折线 / 台阶图：
 * - SVG viewBox 900 × 375；X0 = 70，X1 = 860，Y0 = 310，Y1 = 62；
 * - 红色技术曲线 = 原始两段 cubic；墨色规则线 = 原始 steps 台阶；
 * - 事件点按 CHASE.events 的 p 落在 path.getPointAtLength 上，
 *   dy / anchor 决定圆点旁文字的位置，与原文一致；
 * - 年份、事件、图例、旁白、按钮文案全部来自 CHASE，不在组件里改写。
 *
 * 自动推演：挂载约 500ms 后开始，90ms / 步；拖 range 或按暂停即由用户接管。
 * reduced / static 初始化 100%，不自动播放；timer 与测量 rAF 在卸载时清理。
 */
const props = defineProps({
  chase: {
    type: Object,
    default: () => CHASE,
  },
})

const data = computed(() => props.chase || CHASE)
const { isReducedMotion } = useReducedMotion()

/* ------------------------------------------------------------------ */
/* 几何：与 3.0 HTML 的 xOf / techPath / rulePath 完全对应            */
/* ------------------------------------------------------------------ */

const X0 = 70
const X1 = 860
const Y0 = 310
const Y1 = 62
const YEAR_START = 2023
const YEAR_SPAN = 3

const STEP_MS = 90
const AUTO_DELAY = 500

const RULE_STEPS = [
  [2024.45, Y0 - 70],
  [2026.0, Y0 - 110],
  [2026.4, Y0 - 150],
  [2026.66, Y0 - 190],
]

function xOf(year, frac = 0) {
  return X0 + ((year - YEAR_START + frac) / YEAR_SPAN) * (X1 - X0)
}

function round2(value) {
  return Math.round(value * 100) / 100
}

const techPath = computed(() => {
  const startY = Y0
  return [
    `M ${round2(xOf(2023))} ${startY}`,
    `C ${round2(xOf(2024))} ${Y0 - 40}, ${round2(xOf(2024, 0.6))} ${Y0 - 70}, ${round2(xOf(2025))} ${Y0 - 160}`,
    `C ${round2(xOf(2025, 0.6))} ${Y0 - 230}, ${round2(xOf(2026))} ${Y0 - 250}, ${round2(xOf(2026))} ${Y1 + 10}`,
  ].join(' ')
})

const rulePath = computed(() => {
  let d = `M ${round2(xOf(2023))} ${Y0} L ${round2(xOf(2024.45))} ${Y0}`
  RULE_STEPS.forEach((step, index) => {
    const prevY = index === 0 ? Y0 : RULE_STEPS[index - 1][1]
    d += ` L ${round2(xOf(step[0]))} ${prevY} L ${round2(xOf(step[0]))} ${step[1]}`
  })
  const last = RULE_STEPS[RULE_STEPS.length - 1]
  d += ` L ${round2(xOf(2026.99))} ${last[1]}`
  return d
})

/* ------------------------------------------------------------------ */
/* 状态                                                               */
/* ------------------------------------------------------------------ */

const techPathEl = ref(null)
const rulePathEl = ref(null)

const pct = ref(isReducedMotion.value ? 100 : 0)
const playing = ref(false)
const techLength = ref(0)
const ruleLength = ref(0)
const eventPoints = ref([])

let ticker = 0
let autoTimer = 0
let measureFrame = 0
let disposed = false

const progress = computed(() => Math.min(1, Math.max(0, pct.value / 100)))
const ruleProgress = computed(() =>
  Math.min(1, Math.max(0, (progress.value - 0.28) / 0.72)),
)

const events = computed(() =>
  (data.value.events || []).map((event, index) => ({
    ...event,
    index,
    // 规则事件沿墨线出现，阈值与 3.0 HTML 的 data-p 一致
    threshold: event.line === 'r' ? 0.28 + event.p * 0.72 : event.p,
  })),
)

const renderedEvents = computed(() => {
  const points = eventPoints.value
  if (points.length !== events.value.length) return []
  return events.value
    .map((event, index) => ({ ...event, point: points[index] }))
    .filter((event) => event.point)
})

const techDashStyle = computed(() => {
  if (!techLength.value) return {}
  return {
    strokeDasharray: `${techLength.value}`,
    strokeDashoffset: `${techLength.value * (1 - progress.value)}`,
  }
})

const ruleDashStyle = computed(() => {
  if (!ruleLength.value) return {}
  return {
    strokeDasharray: `${ruleLength.value}`,
    strokeDashoffset: `${ruleLength.value * (1 - ruleProgress.value)}`,
  }
})

const svgTitleId = computed(() => `${data.value.anchor || 'ev5'}-svg-title`)

function isEventVisible(event) {
  return progress.value + 1e-6 >= event.threshold
}

function labelDy(event) {
  return typeof event.dy === 'number' && event.dy !== 0 ? event.dy : -13
}

/* ------------------------------------------------------------------ */
/* 旁白 / 按钮文案                                                     */
/* ------------------------------------------------------------------ */

const currentNote = computed(() => {
  const notes = data.value.notes || []
  if (!notes.length) return { html: '', text: '' }
  let picked = notes[0]
  for (const note of notes) {
    // 最后一条旁白的 p 为 1.01（原文数据），range 最大 100 时必须能到达；
    // 这里只把阈值夹到 [0, 1]，不改写旁白文本。
    const threshold = Math.min(1, Math.max(0, note.p))
    if (progress.value + 0.001 >= threshold) picked = note
  }
  return picked
})

const noteHtml = computed(() => sanitizeRich(currentNote.value.html))
const noteText = computed(() => currentNote.value.text || '')

const playLabel = computed(() => {
  if (playing.value) return data.value.play.playing
  if (pct.value >= 100) return data.value.play.done
  return data.value.play.idle
})

/* ------------------------------------------------------------------ */
/* 路径测量：事件点必须落在真实 path 上                                 */
/* ------------------------------------------------------------------ */

function measurePaths() {
  const tech = techPathEl.value
  const rule = rulePathEl.value
  if (!tech || !rule) return false
  if (
    typeof tech.getTotalLength !== 'function' ||
    typeof rule.getTotalLength !== 'function'
  ) {
    return false
  }

  try {
    const techTotal = tech.getTotalLength()
    const ruleTotal = rule.getTotalLength()
    if (
      !Number.isFinite(techTotal) ||
      techTotal <= 0 ||
      !Number.isFinite(ruleTotal) ||
      ruleTotal <= 0
    ) {
      return false
    }

    const points = events.value.map((event) => {
      const node = event.line === 'r' ? rule : tech
      const total = event.line === 'r' ? ruleTotal : techTotal
      const at = Math.min(1, Math.max(0, event.p)) * total
      const point = node.getPointAtLength(at)
      return { x: point.x, y: point.y }
    })

    techLength.value = techTotal
    ruleLength.value = ruleTotal
    eventPoints.value = points
    return true
  } catch (error) {
    // 无布局环境（如预渲染）下 getTotalLength 不可用：保留轴线与年份，
    // 不阻断页面渲染。
    return false
  }
}

/* ------------------------------------------------------------------ */
/* 自动推演 / 手工接管                                                 */
/* ------------------------------------------------------------------ */

function clearAutoTimer() {
  if (autoTimer) {
    window.clearTimeout(autoTimer)
    autoTimer = 0
  }
}

function stopTicker() {
  if (ticker) {
    window.clearInterval(ticker)
    ticker = 0
  }
  playing.value = false
}

function startTicker() {
  if (disposed || isReducedMotion.value || ticker) return
  if (pct.value >= 100) pct.value = 0
  playing.value = true
  ticker = window.setInterval(tick, STEP_MS)
}

function tick() {
  pct.value = Math.min(100, pct.value + 1)
  if (pct.value >= 100) stopTicker()
}

function scheduleAutoPlay() {
  clearAutoTimer()
  if (isReducedMotion.value) {
    pct.value = 100
    return
  }
  autoTimer = window.setTimeout(() => {
    autoTimer = 0
    if (disposed || isReducedMotion.value) return
    startTicker()
  }, AUTO_DELAY)
}

function togglePlay() {
  if (isReducedMotion.value) return
  clearAutoTimer()
  if (playing.value) {
    stopTicker()
    return
  }
  startTicker()
}

function onRangeInput(event) {
  const next = Number(event.target.value)
  pct.value = Number.isFinite(next) ? Math.min(100, Math.max(0, next)) : 0
  // 拖动即视为用户接管，停下自动推演，避免下一秒游标从指下滑走。
  clearAutoTimer()
  stopTicker()
}

watch(isReducedMotion, (reduced) => {
  if (!reduced) return
  clearAutoTimer()
  stopTicker()
  pct.value = 100
})

/* ------------------------------------------------------------------ */
/* 生命周期                                                           */
/* ------------------------------------------------------------------ */

onMounted(() => {
  measurePaths()
  // 幕式转场时 SVG 可能刚插入：下一帧再量一次，仍失败则按未测量降级。
  if (!techLength.value) {
    measureFrame = window.requestAnimationFrame(() => {
      measureFrame = 0
      if (!disposed) measurePaths()
    })
  }
  scheduleAutoPlay()
})

onBeforeUnmount(() => {
  disposed = true
  clearAutoTimer()
  stopTicker()
  if (measureFrame) {
    window.cancelAnimationFrame(measureFrame)
    measureFrame = 0
  }
})
</script>

<template>
  <BoundaryEvidence
    :id="data.anchor || 'ev5'"
    :title="data.title"
    :lead-html="data.leadHtml"
    class="chase-evidence"
  >
    <div class="chase">
      <div class="chase__head">
        <b class="chase__title">{{ data.head }}</b>
        <span class="chase__legend">
          <span
            v-for="item in data.legend"
            :key="item.cls"
            class="chase__legend-item"
          >
            {{ item.label }}
            <i
              class="chase__swatch"
              :class="`chase__swatch--${item.cls}`"
              aria-hidden="true"
            ></i>
          </span>
        </span>
      </div>

      <div
        class="chase__scroll"
        tabindex="0"
        role="group"
        :aria-label="data.head"
      >
        <div class="chase__canvas">
          <svg
            class="chase__svg"
            viewBox="0 0 900 375"
            preserveAspectRatio="xMidYMid meet"
            role="img"
            :aria-labelledby="svgTitleId"
          >
            <title :id="svgTitleId">{{ data.title }}</title>
            <desc>{{ data.leadText }}</desc>

            <g aria-hidden="true">
              <line
                class="chase__baseline"
                :x1="X0"
                :y1="Y0 + 6"
                :x2="X1"
                :y2="Y0 + 6"
              />

              <text
                v-for="year in data.years"
                :key="`year-${year}`"
                class="chase__year"
                :x="xOf(year)"
                :y="Y0 + 26"
                text-anchor="middle"
              >
                {{ year }}
              </text>

              <path
                ref="techPathEl"
                class="chase__line chase__line--tech"
                :d="techPath"
                :style="techDashStyle"
              />
              <path
                ref="rulePathEl"
                class="chase__line chase__line--rule"
                :d="rulePath"
                :style="ruleDashStyle"
              />
            </g>

            <g
              v-for="event in renderedEvents"
              :key="`event-${event.index}`"
              class="chase__event"
              :class="[
                `chase__event--${event.line}`,
                { 'is-visible': isEventVisible(event) },
              ]"
              aria-hidden="true"
            >
              <circle
                class="chase__dot"
                :cx="event.point.x"
                :cy="event.point.y"
                r="5.5"
              />
              <text
                class="chase__label"
                :class="`chase__label--${event.line}`"
                :x="event.point.x"
                :y="event.point.y + labelDy(event)"
                :text-anchor="event.anchor || 'middle'"
              >
                {{ event.txt }}
              </text>
            </g>
          </svg>
        </div>
      </div>

      <div class="chase__controls">
        <input
          class="chase__range"
          type="range"
          :min="data.range.min"
          :max="data.range.max"
          :step="data.range.step"
          :value="pct"
          :aria-label="data.range.ariaLabel"
          :aria-valuetext="noteText"
          :style="{ '--pct': `${pct}%` }"
          @input="onRangeInput"
        />
        <button
          class="chase__play"
          type="button"
          :disabled="isReducedMotion"
          @click="togglePlay"
        >
          {{ playLabel }}
        </button>
      </div>

      <!-- eslint-disable-next-line vue/no-v-html -->
      <p class="chase__note" v-html="noteHtml"></p>
    </div>
  </BoundaryEvidence>
</template>

<style scoped>
.chase {
  /* 浅纸卡：像一张压在卷宗里的旧图表，深浅主题下都保持纸面可读 */
  --chase-red: #9e2f27;
  --chase-ink: #2b241b;
  --chase-paper: color-mix(in srgb, var(--book-page) 84%, #fffdf5);
  --chase-dim: color-mix(in srgb, var(--chase-ink) 70%, var(--chase-paper));

  position: relative;
  min-width: 0;
  margin-top: 0.15rem;
  padding: clamp(0.9rem, 2vw, 1.35rem) clamp(0.8rem, 2vw, 1.3rem)
    clamp(0.65rem, 1.6vw, 0.95rem);
  border: 1px solid color-mix(in srgb, var(--chase-ink) 16%, transparent);
  border-radius: 8px;
  background-color: var(--chase-paper);
  background-image:
    radial-gradient(
      ellipse 70% 54% at 18% 0%,
      rgba(255, 253, 246, 0.42),
      transparent 70%
    ),
    linear-gradient(180deg, rgba(255, 252, 243, 0.18), transparent 42%);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.4),
    0 1px 0 color-mix(in srgb, var(--chase-ink) 8%, transparent);
  color: var(--chase-ink);
  font-family: var(--font-serif);
}

.chase__head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.4rem 1rem;
  min-width: 0;
  margin-bottom: 0.7rem;
}

.chase__title {
  color: var(--chase-ink);
  font-family: var(--font-serif);
  font-size: clamp(0.96rem, 0.35vw + 0.88rem, 1.06rem);
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 1.5;
}

.chase__legend {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem 1.1rem;
  color: var(--chase-dim);
  font-family: var(--font-serif);
  font-size: 0.8rem;
  letter-spacing: 0.02em;
  line-height: 1.5;
}

.chase__legend-item {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  white-space: nowrap;
}

.chase__swatch {
  display: inline-block;
  width: 1.4rem;
  height: 3px;
  border-radius: 2px;
  background: var(--chase-ink);
}

.chase__swatch--t {
  background: var(--chase-red);
}

/* ------------------------------------------------------------------ */
/* SVG                                                                */
/* ------------------------------------------------------------------ */

.chase__scroll {
  min-width: 0;
  overflow-x: auto;
  overflow-y: hidden;
  overscroll-behavior-x: contain;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: thin;
}

.chase__scroll:focus-visible {
  outline: 2px solid var(--chase-red);
  outline-offset: 3px;
}

.chase__canvas {
  width: 100%;
}

.chase__svg {
  display: block;
  width: 100%;
  height: auto;
  /* 与原图一致：超出 900×375 画布的末端台阶与标签被裁掉，不撑开页面 */
  overflow: hidden;
}

.chase__baseline {
  stroke: color-mix(in srgb, var(--chase-ink) 22%, var(--chase-paper));
  stroke-width: 1.5;
}

.chase__year {
  fill: var(--chase-dim);
  font-family: var(--font-serif);
  font-size: 13.5px;
  letter-spacing: 0.04em;
}

.chase__line {
  fill: none;
  stroke-width: 3.5;
  stroke-linecap: round;
  transition: stroke-dashoffset 120ms linear;
}

.chase__line--tech {
  stroke: var(--chase-red);
}

.chase__line--rule {
  stroke: var(--chase-ink);
}

.chase__event {
  opacity: 0;
  transition: opacity 0.45s ease-out;
}

.chase__event.is-visible {
  opacity: 1;
}

.chase__dot {
  fill: var(--chase-red);
}

.chase__event--r .chase__dot {
  fill: var(--chase-ink);
}

.chase__label {
  fill: var(--chase-dim);
  font-family: var(--font-serif);
  font-size: 13.5px;
  letter-spacing: 0.01em;
}

.chase__label--t {
  fill: var(--chase-red);
}

.chase__label--r {
  fill: color-mix(in srgb, var(--chase-ink) 86%, var(--chase-paper));
}

/* ------------------------------------------------------------------ */
/* 控制 / 旁白                                                        */
/* ------------------------------------------------------------------ */

.chase__controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.65rem 0.9rem;
  margin-top: 0.7rem;
}

.chase__range {
  -webkit-appearance: none;
  appearance: none;
  flex: 1 1 10rem;
  min-width: 0;
  height: 1.75rem;
  margin: 0;
  background: transparent;
  cursor: pointer;
}

.chase__range::-webkit-slider-runnable-track {
  height: 4px;
  border-radius: 999px;
  background: linear-gradient(
    90deg,
    var(--chase-red) 0 var(--pct),
    color-mix(in srgb, var(--chase-ink) 16%, transparent) var(--pct) 100%
  );
}

.chase__range::-moz-range-track {
  height: 4px;
  border-radius: 999px;
  background: linear-gradient(
    90deg,
    var(--chase-red) 0 var(--pct),
    color-mix(in srgb, var(--chase-ink) 16%, transparent) var(--pct) 100%
  );
}

.chase__range::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 1rem;
  height: 1rem;
  margin-top: -6px;
  border: 2px solid var(--chase-paper);
  border-radius: 50%;
  background: var(--chase-red);
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--chase-ink) 28%, transparent);
}

.chase__range::-moz-range-thumb {
  width: 0.8rem;
  height: 0.8rem;
  border: 2px solid var(--chase-paper);
  border-radius: 50%;
  background: var(--chase-red);
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--chase-ink) 28%, transparent);
}

.chase__range:focus-visible {
  outline: 2px solid var(--chase-red);
  outline-offset: 3px;
}

.chase__play {
  flex: 0 0 auto;
  min-height: 2.5rem;
  padding: 0.4rem 1.15rem;
  border: 1px solid color-mix(in srgb, var(--chase-ink) 82%, transparent);
  border-radius: 6px;
  color: var(--chase-ink);
  background: transparent;
  font-family: var(--font-serif);
  font-size: 0.88rem;
  letter-spacing: 0.03em;
  line-height: 1.4;
  text-align: center;
  cursor: pointer;
  transition:
    color 0.25s ease,
    background-color 0.25s ease,
    border-color 0.25s ease;
}

.chase__play:hover:not(:disabled) {
  border-color: var(--chase-ink);
  color: var(--chase-paper);
  background: var(--chase-ink);
}

.chase__play:focus-visible {
  outline: 2px solid var(--chase-red);
  outline-offset: 3px;
}

.chase__play:disabled {
  color: var(--chase-dim);
  border-color: color-mix(in srgb, var(--chase-ink) 26%, transparent);
  cursor: default;
  opacity: 0.7;
}

.chase__note {
  min-height: 3.2em;
  margin-top: 0.6rem;
  color: color-mix(in srgb, var(--chase-ink) 76%, var(--chase-paper));
  font-size: clamp(0.86rem, 0.2vw + 0.8rem, 0.96rem);
  line-height: 1.85;
  overflow-wrap: anywhere;
}

/* 提高一级特异性，压过 interactions.css 里按主题切换的 .chase__note b；
   纸卡在深浅主题下都是浅底，红字必须固定为 #9e2f27。 */
.chase .chase__note :deep(b),
.chase .chase__note :deep(strong) {
  color: var(--chase-red);
}

@media (max-width: 899px) {
  .chase__canvas {
    min-width: 640px;
  }
}

@media (max-width: 640px) {
  .chase {
    padding: 0.8rem 0.7rem 0.7rem;
  }

  .chase__head {
    gap: 0.3rem 0.6rem;
  }

  .chase__legend {
    gap: 0.25rem 0.8rem;
    font-size: 0.76rem;
  }

  .chase__controls {
    gap: 0.55rem 0.7rem;
  }

  .chase__range {
    flex-basis: 100%;
  }

  .chase__play {
    width: 100%;
  }

  .chase__note {
    font-size: 0.84rem;
  }
}
</style>
