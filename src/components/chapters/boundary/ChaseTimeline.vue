<script setup>
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'
import BoundaryEvidence from './BoundaryEvidence.vue'
import { sanitizeRich } from './richText.js'
import { CHASE } from '@/data/timeline.js'
import { useReducedMotion } from '@/composables/useReducedMotion.js'

/**
 * 证物 5-1 · 规则追赶图（CHASE）
 *
 * 几何：SVG viewBox 900 × 375；X0/X1 固定，事件 x = X0 + p × (X1 - X0)。
 * 两条水平轨道：红线 = 技术 / 乱象，墨线 = 规则 / 治理。
 * 红线随 range 0–100 推进；墨线从 28% 起追赶（对应 2024.6 第一条规则线），
 * 墨线进度 = (p - .28) / .72，规则事件按 ev.p 落在同一 x 比例上。
 * 文案、年份、事件、旁白全部来自 CHASE，不在组件里改写。
 *
 * 动效：只做入场 stagger（幕式舞台由 SceneStage 负责），本章无 pin、无 scrub。
 * 自动推演 timer / 标签测量 rAF 均在卸载时清理；reduced / static 初始化 100%。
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
/* 几何                                                               */
/* ------------------------------------------------------------------ */

const X0 = 108
const X1 = 846
const TRACK_WIDTH = X1 - X0
const TRACK_T = 170
const TRACK_R = 276
const AXIS_Y = 324
const LABEL_ROW_GAP = 14
const LABEL_PAD = 6

const svgRef = ref(null)
const pct = ref(isReducedMotion.value ? 100 : 0)
const playing = ref(false)
const labelLayout = ref({})
const labelsReady = ref(false)

let ticker = 0
let layoutFrame = 0
let disposed = false

const progress = computed(() => Math.min(1, Math.max(0, pct.value / 100)))
const ruleProgress = computed(() =>
  Math.min(1, Math.max(0, (progress.value - 0.28) / 0.72)),
)

const events = computed(() =>
  (data.value.events || []).map((event, index) => ({
    ...event,
    index,
    x: X0 + event.p * TRACK_WIDTH,
    trackY: event.line === 't' ? TRACK_T : TRACK_R,
  })),
)

const yearPoints = computed(() => {
  const years = data.value.years || []
  if (years.length <= 1) return []
  return years.map((year, index) => ({
    year,
    x: X0 + (index / (years.length - 1)) * TRACK_WIDTH,
  }))
})

const rulerTicks = computed(() =>
  Array.from({ length: 13 }, (_, index) => ({
    key: index,
    x: X0 + (index / 12) * TRACK_WIDTH,
    major: index % 4 === 0,
  })),
)

const svgTitleId = computed(() => `${data.value.anchor || 'ev5'}-svg-title`)

/* ------------------------------------------------------------------ */
/* 进度 / 事件显隐 / 旁白                                             */
/* ------------------------------------------------------------------ */

function isEventVisible(event) {
  const lineProgress = event.line === 't' ? progress.value : ruleProgress.value
  return lineProgress + 1e-6 >= event.p
}

const techDashStyle = computed(() => ({
  '--track-length': `${TRACK_WIDTH}`,
  '--track-offset': `${TRACK_WIDTH * (1 - progress.value)}`,
}))

const ruleDashStyle = computed(() => ({
  '--track-length': `${TRACK_WIDTH}`,
  '--track-offset': `${TRACK_WIDTH * (1 - ruleProgress.value)}`,
}))

const techTipX = computed(() => X0 + progress.value * TRACK_WIDTH)
const ruleTipX = computed(() => X0 + ruleProgress.value * TRACK_WIDTH)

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
/* 自动推演                                                           */
/* ------------------------------------------------------------------ */

function stopTicker() {
  if (ticker) {
    window.clearInterval(ticker)
    ticker = 0
  }
  playing.value = false
}

function tick() {
  pct.value = Math.min(100, pct.value + 1)
  if (pct.value >= 100) stopTicker()
}

function togglePlay() {
  if (isReducedMotion.value) return

  if (playing.value) {
    stopTicker()
    return
  }

  if (pct.value >= 100) pct.value = 0

  playing.value = true
  ticker = window.setInterval(tick, 90)
}

function onRangeInput(event) {
  const next = Number(event.target.value)
  pct.value = Number.isFinite(next) ? Math.min(100, Math.max(0, next)) : 0
}

watch(isReducedMotion, (reduced) => {
  if (!reduced) return
  stopTicker()
  pct.value = 100
})

/* ------------------------------------------------------------------ */
/* 事件标签避让：按实际 bbox 分行，保证 9 个标签不重叠                */
/* ------------------------------------------------------------------ */

function preferredSide(event) {
  const dy = typeof event.dy === 'number' ? event.dy : -13
  return dy < 0 ? 'above' : 'below'
}

function labelYFor(event, side, row) {
  if (side === 'above') {
    const base =
      typeof event.dy === 'number' && event.dy < 0 ? event.dy : -13
    return event.trackY + base - row * LABEL_ROW_GAP
  }
  const base = typeof event.dy === 'number' && event.dy > 0 ? event.dy : 22
  return event.trackY + base + row * LABEL_ROW_GAP
}

function initialLabelY(event) {
  return labelYFor(event, preferredSide(event), 0)
}

function eventLabelY(event) {
  const layout = labelLayout.value[event.index]
  return layout ? layout.y : initialLabelY(event)
}

function estimateWidth(text) {
  let width = 0
  for (const char of String(text)) {
    if (/[\u3000-\u9fff\uff00-\uffef]/.test(char)) width += 11.2
    else if (char === ' ') width += 3.1
    else width += 6
  }
  return width
}

function labelInterval(event, width) {
  if (event.anchor === 'end') return [event.x - width, event.x]
  if (event.anchor === 'start') return [event.x, event.x + width]
  return [event.x - width / 2, event.x + width / 2]
}

async function layoutLabels() {
  await nextTick()
  if (disposed || !svgRef.value) return

  try {
    const nodes = Array.from(
      svgRef.value.querySelectorAll('text[data-ev-index]'),
    )
    const measured = []

    for (const node of nodes) {
      const index = Number(node.dataset.evIndex)
      const event = events.value[index]
      if (!event) continue

      let width = 0
      try {
        width = node.getBBox().width
      } catch (error) {
        width = 0
      }
      if (!Number.isFinite(width) || width <= 0) {
        width = estimateWidth(event.txt)
      }

      const [left, right] = labelInterval(event, width)
      measured.push({
        event,
        left,
        right,
        preferred: preferredSide(event),
      })
    }

    measured.sort((a, b) => a.left - b.left)

    const lanes = new Map()
    const next = {}

    for (const item of measured) {
      const primary = item.preferred
      const secondary = primary === 'above' ? 'below' : 'above'
      const candidates = []
      for (let row = 0; row < 3; row += 1) {
        candidates.push({ side: primary, row })
        candidates.push({ side: secondary, row })
      }

      let chosen = null
      for (const candidate of candidates) {
        const y = labelYFor(item.event, candidate.side, candidate.row)
        if (y < 64 || y > AXIS_Y - 18) continue

        const key = `${item.event.line}:${candidate.side}:${candidate.row}`
        const intervals = lanes.get(key) || []
        const overlaps = intervals.some(
          ([left, right]) =>
            item.left - LABEL_PAD < right && item.right + LABEL_PAD > left,
        )
        if (overlaps) continue

        intervals.push([item.left, item.right])
        lanes.set(key, intervals)
        chosen = { side: candidate.side, row: candidate.row, y }
        break
      }

      if (!chosen) {
        chosen = {
          side: primary,
          row: 0,
          y: initialLabelY(item.event),
        }
      }

      next[item.event.index] = chosen
    }

    labelLayout.value = next
  } catch (error) {
    // 测量失败时保留默认标签位置，至少保证文字可见。
  } finally {
    labelsReady.value = true
  }
}

onMounted(() => {
  layoutFrame = window.requestAnimationFrame(() => {
    layoutFrame = 0
    layoutLabels()
  })

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    document.fonts.ready
      .then(() => {
        if (!disposed) layoutLabels()
      })
      .catch(() => {
        /* 字体不可用时保留首轮测量结果 */
      })
  }
})

onBeforeUnmount(() => {
  disposed = true
  stopTicker()
  if (layoutFrame) {
    window.cancelAnimationFrame(layoutFrame)
    layoutFrame = 0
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
            <i
              class="chase__swatch"
              :class="`chase__swatch--${item.cls}`"
              aria-hidden="true"
            ></i>
            {{ item.label }}
          </span>
        </span>
      </div>

      <div class="chase__ruler" aria-hidden="true"></div>

      <div
        class="chase__scroll"
        tabindex="0"
        role="group"
        :aria-label="data.head"
      >
        <div class="chase__canvas">
          <svg
            ref="svgRef"
            class="chase__svg"
            :class="{ 'is-ready': labelsReady }"
            viewBox="0 0 900 375"
            preserveAspectRatio="xMidYMid meet"
            role="img"
            :aria-labelledby="svgTitleId"
          >
            <title :id="svgTitleId">{{ data.title }}</title>
            <desc>{{ data.leadText }}</desc>

            <!-- 时间轴网格 -->
            <g class="chase__grid" aria-hidden="true">
              <line
                v-for="point in yearPoints"
                :key="`grid-${point.year}`"
                :x1="point.x"
                :y1="64"
                :x2="point.x"
                :y2="AXIS_Y"
              />
            </g>

            <!-- 两条水平轨道：底色虚线 + 推进实线 -->
            <g class="chase__tracks" aria-hidden="true">
              <line
                class="chase__track-ghost"
                :x1="X0"
                :y1="TRACK_T"
                :x2="X1"
                :y2="TRACK_T"
              />
              <line
                class="chase__track-ghost"
                :x1="X0"
                :y1="TRACK_R"
                :x2="X1"
                :y2="TRACK_R"
              />

              <line
                class="chase__track chase__track--tech"
                :x1="X0"
                :y1="TRACK_T"
                :x2="X1"
                :y2="TRACK_T"
                :style="techDashStyle"
              />
              <line
                class="chase__track chase__track--rule"
                :x1="X0"
                :y1="TRACK_R"
                :x2="X1"
                :y2="TRACK_R"
                :style="ruleDashStyle"
              />

              <circle
                class="chase__tip chase__tip--tech"
                :cx="techTipX"
                :cy="TRACK_T"
                r="4"
              />
              <circle
                v-if="ruleProgress > 0.002"
                class="chase__tip chase__tip--rule"
                :cx="ruleTipX"
                :cy="TRACK_R"
                r="4"
              />
            </g>

            <!-- 规则尺 / 年份轴 -->
            <g class="chase__axis" aria-hidden="true">
              <line
                class="chase__axis-line"
                :x1="X0"
                :y1="AXIS_Y"
                :x2="X1"
                :y2="AXIS_Y"
              />
              <line
                v-for="tick in rulerTicks"
                :key="`tick-${tick.key}`"
                class="chase__tick"
                :class="{ 'chase__tick--major': tick.major }"
                :x1="tick.x"
                :y1="AXIS_Y - (tick.major ? 11 : 5)"
                :x2="tick.x"
                :y2="AXIS_Y"
              />
            </g>

            <text
              v-for="point in yearPoints"
              :key="`year-${point.year}`"
              class="chase__year"
              :x="point.x"
              :y="AXIS_Y + 25"
              text-anchor="middle"
            >
              {{ point.year }}
            </text>

            <!-- 轨道名（与图例同文） -->
            <text
              class="chase__track-label chase__track-label--tech"
              x="18"
              :y="TRACK_T + 4"
            >
              {{ data.legend?.[0]?.label }}
            </text>
            <text
              class="chase__track-label chase__track-label--rule"
              x="18"
              :y="TRACK_R + 4"
            >
              {{ data.legend?.[1]?.label }}
            </text>

            <!-- 9 个事件点 + 标签 -->
            <g
              v-for="event in events"
              :key="`event-${event.index}`"
              class="chase__event"
              :class="[
                `chase__event--${event.line}`,
                { 'is-visible': isEventVisible(event) },
              ]"
            >
              <circle
                class="chase__event-halo"
                :cx="event.x"
                :cy="event.trackY"
                r="9"
              />
              <circle
                class="chase__event-dot"
                :cx="event.x"
                :cy="event.trackY"
                r="4.5"
              />
              <text
                class="chase__event-label"
                :class="`chase__event-label--${event.line}`"
                :x="event.x"
                :y="eventLabelY(event)"
                :text-anchor="event.anchor || 'middle'"
                :data-ev-index="event.index"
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
  position: relative;
  margin-top: 0.25rem;
  padding: clamp(0.8rem, 2vw, 1.15rem);
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background-color: color-mix(in srgb, var(--paper-2) 54%, transparent);
  background-image:
    repeating-linear-gradient(
      90deg,
      color-mix(in srgb, var(--line) 26%, transparent) 0 1px,
      transparent 1px 38px
    ),
    repeating-linear-gradient(
      0deg,
      color-mix(in srgb, var(--line) 18%, transparent) 0 1px,
      transparent 1px 38px
    );
  /* 圆角裁切只作用在面板四角：控制条、滑块与事件标签都在内边距以内 */
  overflow: hidden;
}

.chase__head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.45rem 1rem;
  min-width: 0;
}

.chase__title {
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: var(--text-base);
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 1.5;
}

.chase__legend {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem 0.95rem;
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.04em;
  line-height: 1.5;
}

.chase__legend-item {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  white-space: nowrap;
}

.chase__swatch {
  display: inline-block;
  width: 1.35rem;
  height: 3px;
  border-radius: 2px;
  background: var(--ink);
}

.chase__swatch--t {
  background: var(--alert);
}

.chase__swatch--r {
  background: var(--ink);
}

.chase__ruler {
  height: 6px;
  margin: 0.7rem 0 0.45rem;
  border-bottom: 1px solid var(--line);
  background: repeating-linear-gradient(
    90deg,
    color-mix(in srgb, var(--line) 92%, transparent) 0 1px,
    transparent 1px 12px
  );
  opacity: 0.7;
}

.chase__scroll {
  min-width: 0;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: thin;
}

.chase__scroll:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 3px;
}

.chase__canvas {
  width: 100%;
}

.chase__svg {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
}

/* ------------------------------------------------------------------ */
/* SVG                                                                */
/* ------------------------------------------------------------------ */

.chase__grid line {
  stroke: var(--line);
  stroke-width: 1;
  stroke-dasharray: 2 7;
  opacity: 0.55;
}

.chase__track-ghost {
  stroke: var(--line);
  stroke-width: 1;
  stroke-dasharray: 2 7;
  stroke-linecap: round;
  opacity: 0.7;
}

.chase__track {
  fill: none;
  stroke-width: 3.5;
  stroke-linecap: round;
  stroke-dasharray: var(--track-length);
  stroke-dashoffset: var(--track-offset);
  transition: stroke-dashoffset 120ms linear;
}

.chase__track--tech {
  stroke: var(--alert);
}

.chase__track--rule {
  stroke: var(--ink);
}

.chase__tip {
  stroke: var(--paper);
  stroke-width: 1.5;
}

.chase__tip--tech {
  fill: var(--alert);
}

.chase__tip--rule {
  fill: var(--ink);
}

.chase__axis-line {
  stroke: var(--line);
  stroke-width: 1.2;
}

.chase__tick {
  stroke: var(--line);
  stroke-width: 1;
  opacity: 0.6;
}

.chase__tick--major {
  stroke: var(--gold);
  stroke-width: 1.4;
  opacity: 0.85;
}

.chase__year {
  fill: color-mix(in srgb, var(--gold) 78%, var(--ink));
  font-family: var(--font-mono);
  font-size: 12.5px;
  letter-spacing: 0.12em;
}

.chase__track-label {
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.08em;
}

.chase__track-label--tech {
  fill: var(--alert);
}

.chase__track-label--rule {
  fill: var(--ink-dim);
}

.chase__event {
  opacity: 0;
  transition: opacity 0.4s var(--ease-out);
}

.chase__event.is-visible {
  opacity: 1;
}

.chase__event-halo {
  fill: var(--alert-soft);
}

.chase__event--r .chase__event-halo {
  fill: var(--gold-soft);
}

.chase__event-dot {
  fill: var(--alert);
  stroke: var(--paper);
  stroke-width: 1.4;
}

.chase__event--r .chase__event-dot {
  fill: var(--ink);
}

.chase__event-label {
  fill: var(--ink);
  font-family: var(--font-sans);
  font-size: 11px;
  letter-spacing: 0.01em;
  paint-order: stroke;
  stroke: var(--paper);
  stroke-width: 3px;
  stroke-linejoin: round;
}

/* 首帧先隐藏标签，等 onMounted 量完 bbox 再显示，避免重叠闪烁 */
.chase__svg:not(.is-ready) .chase__event-label {
  opacity: 0;
}

.chase__event-label--t {
  fill: color-mix(in srgb, var(--alert) 84%, var(--ink));
}

.chase__event--r .chase__event-label {
  fill: var(--ink);
}

/* ------------------------------------------------------------------ */
/* 控制 / 旁白                                                        */
/* ------------------------------------------------------------------ */

.chase__controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.65rem 0.9rem;
  margin-top: 0.8rem;
}

.chase__range {
  -webkit-appearance: none;
  appearance: none;
  flex: 1 1 11rem;
  min-width: 0;
  height: 1.6rem;
  margin: 0;
  background: transparent;
  cursor: pointer;
}

.chase__range::-webkit-slider-runnable-track {
  height: 3px;
  border-radius: 2px;
  background: linear-gradient(
    90deg,
    var(--alert) 0 var(--pct),
    color-mix(in srgb, var(--line) 92%, transparent) var(--pct) 100%
  );
}

.chase__range::-moz-range-track {
  height: 3px;
  border-radius: 2px;
  background: linear-gradient(
    90deg,
    var(--alert) 0 var(--pct),
    color-mix(in srgb, var(--line) 92%, transparent) var(--pct) 100%
  );
}

.chase__range::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 1rem;
  height: 1rem;
  margin-top: -6.5px;
  border: 2px solid var(--alert);
  border-radius: 50%;
  background: var(--paper);
  box-shadow: 0 0 0 3px var(--alert-soft);
}

.chase__range::-moz-range-thumb {
  width: 0.8rem;
  height: 0.8rem;
  border: 2px solid var(--alert);
  border-radius: 50%;
  background: var(--paper);
  box-shadow: 0 0 0 3px var(--alert-soft);
}

.chase__range:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 3px;
}

.chase__play {
  flex: 0 0 auto;
  min-height: 2.5rem;
  padding: 0.45rem 1rem;
  border: 1px solid var(--gold);
  color: var(--ink);
  background: transparent;
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.06em;
  line-height: 1.4;
  text-align: center;
  transition:
    color var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out);
}

.chase__play:hover:not(:disabled) {
  border-color: var(--accent);
  color: var(--accent);
}

.chase__play:disabled {
  border-color: var(--line);
  color: var(--ink-dim);
  cursor: default;
  opacity: 0.7;
}

.chase__note {
  min-height: 3.4em;
  margin-top: 0.8rem;
  padding: 0.35rem 0 0.35rem 0.8rem;
  border-left: 2px solid var(--accent);
  color: var(--ink);
  font-size: var(--text-sm);
  line-height: 1.85;
  overflow-wrap: anywhere;
}

.chase__note :deep(b),
.chase__note :deep(strong) {
  color: color-mix(in srgb, var(--alert) 82%, var(--ink));
}

@media (max-width: 899px) {
  .chase__canvas {
    min-width: 760px;
  }
}

@media (max-width: 640px) {
  .chase {
    padding: 0.7rem 0.6rem 0.8rem;
  }

  .chase__play {
    width: 100%;
  }

  .chase__range {
    flex-basis: 100%;
  }

  .chase__note {
    font-size: 0.82rem;
  }
}
</style>
