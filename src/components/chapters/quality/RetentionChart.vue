<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useReducedMotion } from '@/composables/useReducedMotion.js'

/**
 * RetentionChart —— 付费订户追看留存对照（自定义 SVG）。
 *
 * - 数据：10 / 30 / 60 分钟；My Muse 98 / 95 / 93，My Drama 96 / 92 / 88；
 * - 纵轴自 85% 截断，只标 90 / 95 / 100，浅色带为 AI 领先区间；
 * - 进入视口后自左向右绘制，点、线、面积带随绘制出现；
 * - 悬停 / 键盘聚焦数据列显示两组数值与 AI 领先 pp。
 *
 * 不直接复用原始数据截图，颜色与线型沿用全站图表 token：
 * AI 为金色实线 + 实心点，真人为暗色虚线 + 空心点。
 */

const props = defineProps({
  data: {
    type: Object,
    required: true,
  },
})

const { isReducedMotion } = useReducedMotion()

const rootRef = ref(null)
const chartWidth = ref(720)
const activeIndex = ref(-1)
const started = ref(false)
const revealWidth = ref(0)

let resizeObserver = null
let intersectionObserver = null
let revealFrame = 0
let drawStart = 0

const FALLBACK_WIDTH = 720
const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

const categories = computed(() => props.data.categories || [])
const aiValues = computed(() => props.data.ai?.values || [])
const realValues = computed(() => props.data.real?.values || [])
const leadValues = computed(() => props.data.lead || [])

const compact = computed(() => chartWidth.value < 560)
const chartHeight = computed(() => (compact.value ? 300 : 382))

const layout = computed(() => {
  const width = Math.max(260, chartWidth.value || FALLBACK_WIDTH)
  const height = chartHeight.value
  const margin = compact.value
    ? { top: 66, right: 54, bottom: 46, left: 36 }
    : { top: 64, right: 64, bottom: 50, left: 46 }
  const plotW = Math.max(40, width - margin.left - margin.right)
  const plotH = Math.max(40, height - margin.top - margin.bottom)
  const [minY, maxY] = props.data.yDomain || [85, 100]
  const count = Math.max(1, categories.value.length)

  const xAt = (index) =>
    margin.left +
    (count <= 1 ? plotW / 2 : (index * plotW) / (count - 1))
  const yAt = (value) =>
    margin.top + (1 - (value - minY) / (maxY - minY)) * plotH

  return { width, height, margin, plotW, plotH, minY, maxY, xAt, yAt, count }
})

const points = computed(() =>
  categories.value.map((category, index) => ({
    index,
    label: category.label,
    short: category.short,
    x: layout.value.xAt(index),
    ai: aiValues.value[index],
    real: realValues.value[index],
    aiY: layout.value.yAt(aiValues.value[index]),
    realY: layout.value.yAt(realValues.value[index]),
  })),
)

const aiPath = computed(() =>
  points.value
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x.toFixed(2)} ${point.aiY.toFixed(2)}`)
    .join(' '),
)

const realPath = computed(() =>
  points.value
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x.toFixed(2)} ${point.realY.toFixed(2)}`)
    .join(' '),
)

const bandPath = computed(() => {
  if (!points.value.length) return ''
  const top = points.value
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x.toFixed(2)} ${point.aiY.toFixed(2)}`)
    .join(' ')
  const bottom = [...points.value]
    .reverse()
    .map((point) => `L ${point.x.toFixed(2)} ${point.realY.toFixed(2)}`)
    .join(' ')
  return `${top} ${bottom} Z`
})

const yTicks = computed(() =>
  (props.data.yTicks || [90, 95, 100]).map((value) => ({
    value,
    y: layout.value.yAt(value),
  })),
)

const axisY = computed(() => layout.value.yAt(layout.value.minY))

const aiLabels = computed(() =>
  points.value.map((point, index) => ({
    ...point,
    anchor:
      index === 0 ? 'start' : index === points.value.length - 1 ? 'end' : 'middle',
    dx: index === 0 ? 4 : index === points.value.length - 1 ? -4 : 0,
    y: point.aiY - (compact.value ? 10 : 12),
    text: `${point.ai}%`,
  })),
)

const gapBadges = computed(() =>
  points.value.map((point, index) => {
    const offset =
      index === 0
        ? compact.value
          ? 13
          : 17
        : index === points.value.length - 1
          ? compact.value
            ? -13
            : -17
          : 0
    return {
      index,
      x: point.x + offset,
      y: point.aiY + (point.realY - point.aiY) * 0.3,
      width: compact.value ? 36 : 42,
      height: compact.value ? 15 : 16,
      text: `+${leadValues.value[index]}pp`,
    }
  }),
)

const activeReadout = computed(() => {
  const index = activeIndex.value
  const point = points.value[index]
  if (!point) return null
  const width = compact.value ? 188 : 198
  return {
    ...point,
    gap: leadValues.value[index],
    width,
    left: clamp(point.x, width / 2 + 4, layout.value.width - width / 2 - 4),
  }
})

const activeX = computed(() => points.value[activeIndex.value]?.x || 0)

const hitAreas = computed(() => {
  const xs = points.value.map((point) => point.x)
  return points.value.map((point, index) => {
    const left = index === 0 ? 0 : (xs[index - 1] + point.x) / 2
    const right =
      index === points.value.length - 1
        ? layout.value.width
        : (point.x + xs[index + 1]) / 2
    return {
      ...point,
      left,
      width: Math.max(1, right - left),
      ariaLabel: `${point.label}：${props.data.ai?.name || 'My Muse'} ${point.ai}%，${props.data.real?.name || 'My Drama'} ${point.real}%，AI 领先 ${leadValues.value[index]} 个百分点`,
    }
  })
})

const chartDescription = computed(() => {
  const parts = points.value.map(
    (point, index) =>
      `${point.label}：${props.data.ai?.name || 'My Muse'} ${point.ai}%，${props.data.real?.name || 'My Drama'} ${point.real}%，AI 领先 ${leadValues.value[index]} 个百分点`,
  )
  return `付费订户追看留存对照。${parts.join('；')}。纵轴自 ${layout.value.minY}% 截断。`
})

function setActive(index) {
  activeIndex.value = index
}

function ensureDefaultActive() {
  if (activeIndex.value >= 0) return
  activeIndex.value = Math.max(0, categories.value.length - 1)
}

function stopReveal() {
  if (revealFrame) {
    cancelAnimationFrame(revealFrame)
    revealFrame = 0
  }
}

function finishReveal() {
  stopReveal()
  started.value = true
  revealWidth.value = layout.value.width
  ensureDefaultActive()
}

function tickReveal(now) {
  const duration = 1050
  const progress = Math.min(1, Math.max(0, (now - drawStart) / duration))
  const eased = 1 - (1 - progress) ** 3
  revealWidth.value = layout.value.width * eased

  if (progress < 1) {
    revealFrame = requestAnimationFrame(tickReveal)
  } else {
    revealFrame = 0
    revealWidth.value = layout.value.width
    ensureDefaultActive()
  }
}

function startReveal() {
  if (started.value) return
  started.value = true

  if (isReducedMotion.value) {
    finishReveal()
    return
  }

  stopReveal()
  drawStart = performance.now()
  revealWidth.value = 0
  revealFrame = requestAnimationFrame(tickReveal)
}

function applyWidth(width) {
  const next = Math.round(width || 0)
  if (!next) return
  if (Math.abs(next - chartWidth.value) < 1) return

  chartWidth.value = next
  if (started.value) {
    revealWidth.value = layout.value.width
    ensureDefaultActive()
  }
}

onMounted(() => {
  const el = rootRef.value
  if (!el) return
  applyWidth(el.clientWidth)

  if (typeof ResizeObserver === 'function') {
    resizeObserver = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect?.width || 0
      applyWidth(width)
    })
    resizeObserver.observe(el)
  }

  if (isReducedMotion.value || typeof IntersectionObserver !== 'function') {
    finishReveal()
    return
  }

  intersectionObserver = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      intersectionObserver?.disconnect()
      intersectionObserver = null
      startReveal()
    },
    { threshold: 0.3 },
  )
  intersectionObserver.observe(el)
})

onBeforeUnmount(() => {
  stopReveal()
  intersectionObserver?.disconnect()
  intersectionObserver = null
  resizeObserver?.disconnect()
  resizeObserver = null
})
</script>

<template>
  <div ref="rootRef" class="retention-chart">
    <div class="retention-chart__canvas">
      <svg
        class="retention-chart__svg"
        :viewBox="`0 0 ${layout.width} ${layout.height}`"
        :style="{ height: `${layout.height}px` }"
        role="group"
        :aria-label="chartDescription"
        preserveAspectRatio="xMidYMid meet"
      >
        <title>My Muse 与 My Drama 付费订户追看留存对照</title>
        <desc>{{ chartDescription }}</desc>

        <defs>
          <linearGradient id="retention-band-gradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" style="stop-color: var(--gold); stop-opacity: 0.26" />
            <stop offset="100%" style="stop-color: var(--gold); stop-opacity: 0.05" />
          </linearGradient>

          <clipPath id="retention-reveal-clip">
            <rect :width="revealWidth" :height="layout.height" x="0" y="0" />
          </clipPath>
        </defs>

        <!-- 轴与网格 -->
        <g class="retention-axis" aria-hidden="true">
          <line
            :x1="layout.margin.left"
            :x2="layout.width - layout.margin.right"
            :y1="axisY"
            :y2="axisY"
            class="retention-axis__line"
          />
          <line
            :x1="layout.margin.left"
            :x2="layout.margin.left"
            :y1="layout.margin.top"
            :y2="axisY"
            class="retention-axis__line"
          />

          <g v-for="tick in yTicks" :key="`y-${tick.value}`">
            <line
              :x1="layout.margin.left"
              :x2="layout.width - layout.margin.right"
              :y1="tick.y"
              :y2="tick.y"
              class="retention-grid"
            />
            <line
              :x1="layout.margin.left - 4"
              :x2="layout.margin.left"
              :y1="tick.y"
              :y2="tick.y"
              class="retention-axis__tick"
            />
            <text
              :x="layout.margin.left - 8"
              :y="tick.y + 4"
              class="retention-axis__label retention-axis__label--y"
              text-anchor="end"
            >
              {{ tick.value }}%
            </text>
          </g>

          <line
            v-for="point in points"
            :key="`x-grid-${point.index}`"
            :x1="point.x"
            :x2="point.x"
            :y1="layout.margin.top"
            :y2="axisY"
            class="retention-grid retention-grid--x"
          />

          <line
            v-for="point in points"
            :key="`x-tick-${point.index}`"
            :x1="point.x"
            :x2="point.x"
            :y1="axisY"
            :y2="axisY + 4"
            class="retention-axis__tick"
          />

          <text
            v-for="point in points"
            :key="`x-label-${point.index}`"
            :x="point.x"
            :y="layout.height - layout.margin.bottom + (compact ? 20 : 23)"
            class="retention-axis__label retention-axis__label--x"
            :text-anchor="
              point.index === 0
                ? 'start'
                : point.index === points.length - 1
                  ? 'end'
                  : 'middle'
            "
          >
            {{ point.label }}
          </text>
        </g>

        <!-- 绘制区：入视口时自左向右擦除出现 -->
        <g
          class="retention-plot"
          :class="{ 'is-drawn': started }"
          :clip-path="`url(#retention-reveal-clip)`"
        >
          <path class="retention-band" :d="bandPath" />
          <path class="retention-line retention-line--real" :d="realPath" />
          <path class="retention-line retention-line--ai" :d="aiPath" />

          <g
            v-for="point in points"
            :key="`point-${point.index}`"
            class="retention-point"
            :class="{ 'is-active': activeIndex === point.index }"
            :style="{ '--point-delay': `${0.32 + point.index * 0.16}s` }"
          >
            <circle
              class="retention-ring retention-ring--ai"
              :cx="point.x"
              :cy="point.aiY"
              :r="compact ? 9.5 : 11"
            />
            <circle
              class="retention-ring retention-ring--real"
              :cx="point.x"
              :cy="point.realY"
              :r="compact ? 8.5 : 10"
            />
            <circle
              class="retention-dot retention-dot--ai"
              :cx="point.x"
              :cy="point.aiY"
              :r="compact ? 4.4 : 4.9"
            />
            <circle
              class="retention-dot retention-dot--real"
              :cx="point.x"
              :cy="point.realY"
              :r="compact ? 3.9 : 4.4"
            />
          </g>

          <g v-for="label in aiLabels" :key="`ai-label-${label.index}`">
            <text
              :x="label.x + label.dx"
              :y="label.y"
              class="retention-value retention-value--ai"
              :text-anchor="label.anchor"
            >
              {{ label.text }}
            </text>
          </g>

          <g v-for="badge in gapBadges" :key="`gap-${badge.index}`" class="retention-gap">
            <g :transform="`translate(${badge.x} ${badge.y})`">
              <rect
                :x="-badge.width / 2"
                :y="-badge.height / 2"
                :width="badge.width"
                :height="badge.height"
                :rx="badge.height / 2"
                class="retention-gap__box"
              />
              <text
                :y="badge.height / 2 - 3.6"
                class="retention-gap__text"
                text-anchor="middle"
              >
                {{ badge.text }}
              </text>
            </g>
          </g>
        </g>

        <!-- 活动参考线 -->
        <line
          v-if="activeReadout && started"
          :x1="activeX"
          :x2="activeX"
          :y1="layout.margin.top - 6"
          :y2="axisY"
          class="retention-guide"
          aria-hidden="true"
        />

        <!-- 透明命中列：鼠标悬停 / 键盘聚焦读值 -->
        <rect
          v-for="area in hitAreas"
          :key="`hit-${area.index}`"
          :x="area.left"
          :y="0"
          :width="area.width"
          :height="layout.height"
          class="retention-hit"
          role="button"
          tabindex="0"
          :aria-label="area.ariaLabel"
          @mouseenter="setActive(area.index)"
          @focus="setActive(area.index)"
          @keydown.enter.prevent="setActive(area.index)"
          @keydown.space.prevent="setActive(area.index)"
        />
      </svg>

      <div
        v-if="activeReadout && started"
        class="retention-readout"
        :style="{ left: `${activeReadout.left}px`, width: `${activeReadout.width}px` }"
        aria-hidden="true"
      >
        <span class="retention-readout__time">{{ activeReadout.label }}</span>
        <span class="retention-readout__gap">+{{ activeReadout.gap }}pp</span>
        <span class="retention-readout__row">
          <i class="retention-swatch retention-swatch--ai"></i>
          <em>{{ data.ai.name }}</em>
          <b>{{ activeReadout.ai }}%</b>
        </span>
        <span class="retention-readout__row">
          <i class="retention-swatch retention-swatch--real"></i>
          <em>{{ data.real.name }}</em>
          <b>{{ activeReadout.real }}%</b>
        </span>
      </div>
    </div>

    <p class="retention-chart__hint">{{ data.readoutHint }}</p>
  </div>
</template>

<style scoped>
.retention-chart {
  position: relative;
  width: 100%;
  min-width: 0;
}

.retention-chart__canvas {
  position: relative;
  width: 100%;
  min-width: 0;
}

.retention-chart__svg {
  display: block;
  width: 100%;
  max-width: 100%;
  overflow: visible;
  touch-action: manipulation;
}

/* ============================================================
   轴 / 网格 / 文本
   ============================================================ */

.retention-axis__line {
  stroke: color-mix(in srgb, var(--line-strong) 82%, transparent);
  stroke-width: 1;
}

.retention-grid {
  stroke: color-mix(in srgb, var(--line) 78%, transparent);
  stroke-width: 1;
  stroke-dasharray: 2 5;
}

.retention-grid--x {
  opacity: 0.34;
}

.retention-axis__tick {
  stroke: color-mix(in srgb, var(--line-strong) 82%, transparent);
  stroke-width: 1;
}

.retention-axis__label {
  fill: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: 10.5px;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
}

.retention-axis__label--y {
  font-size: 10px;
}

.retention-axis__label--x {
  fill: color-mix(in srgb, var(--ink-dim) 92%, var(--ink));
  font-size: 10.5px;
}

/* ============================================================
   数据绘制
   ============================================================ */

.retention-band {
  fill: url(#retention-band-gradient);
  opacity: 0;
  transition: opacity 0.7s var(--ease-out) 0.3s;
}

.is-drawn .retention-band {
  opacity: 1;
}

.retention-line {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.retention-line--ai {
  stroke: var(--gold);
  stroke-width: 2.5;
  filter: drop-shadow(0 2px 5px color-mix(in srgb, var(--gold) 26%, transparent));
}

.retention-line--real {
  stroke: color-mix(in srgb, var(--ink-dim) 88%, var(--ink));
  stroke-width: 1.7;
  stroke-dasharray: 5 5;
}

.retention-point {
  /* 动画落在每个点上，避免整组按 bbox 中心缩放导致点位漂移。 */
}

.retention-dot {
  transform-box: fill-box;
  transform-origin: 50% 50%;
  transform: scale(0);
  transition:
    transform 0.42s var(--ease-thump) var(--point-delay, 0.3s),
    filter 0.24s var(--ease-out);
}

.is-drawn .retention-dot {
  transform: scale(1);
}

.retention-dot--ai {
  fill: var(--gold);
  stroke: var(--paper);
  stroke-width: 2;
}

.retention-dot--real {
  fill: var(--paper);
  stroke: color-mix(in srgb, var(--ink-dim) 92%, var(--ink));
  stroke-width: 1.8;
}

.retention-ring {
  fill: none;
  stroke-width: 1.2;
  opacity: 0;
  transform-box: fill-box;
  transform-origin: 50% 50%;
  transform: scale(0.72);
  transition:
    opacity 0.26s var(--ease-out),
    transform 0.3s var(--ease-out);
}

.retention-ring--ai {
  stroke: var(--gold);
}

.retention-ring--real {
  stroke: color-mix(in srgb, var(--ink-dim) 92%, var(--ink));
}

.retention-point.is-active .retention-ring {
  opacity: 0.62;
  transform: scale(1);
}

.retention-point.is-active .retention-dot {
  filter: drop-shadow(0 0 5px color-mix(in srgb, var(--gold) 55%, transparent));
}

.retention-value {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  font-weight: 700;
  letter-spacing: 0.01em;
}

.retention-value--ai {
  fill: color-mix(in srgb, var(--gold) 88%, var(--ink));
  font-size: 11.5px;
}

.retention-gap__box {
  fill: color-mix(in srgb, var(--paper) 94%, transparent);
  stroke: color-mix(in srgb, var(--gold) 48%, var(--line));
  stroke-width: 1;
}

.retention-gap__text {
  fill: color-mix(in srgb, var(--gold) 90%, var(--ink));
  font-family: var(--font-mono);
  font-size: 9px;
  font-variant-numeric: tabular-nums;
  font-weight: 700;
  letter-spacing: 0.01em;
}

.retention-guide {
  stroke: color-mix(in srgb, var(--gold) 46%, transparent);
  stroke-width: 1;
  stroke-dasharray: 3 5;
}

.retention-hit {
  fill: transparent;
  cursor: crosshair;
  outline: none;
  pointer-events: all;
}

.retention-hit:focus-visible {
  fill: var(--gold-soft);
  fill-opacity: 0.24;
}

/* ============================================================
   交互数值条
   ============================================================ */

.retention-readout {
  position: absolute;
  top: 2px;
  z-index: 3;
  display: grid;
  grid-template-columns: minmax(0, auto) auto;
  align-items: center;
  gap: 0.12rem 0.55rem;
  padding: 0.38rem 0.55rem;
  border: 1px solid color-mix(in srgb, var(--gold) 38%, var(--line));
  border-radius: var(--radius-sm);
  background: color-mix(in srgb, var(--paper) 95%, transparent);
  box-shadow: var(--shadow-1);
  color: var(--ink);
  font-family: var(--font-mono);
  font-size: 0.6rem;
  line-height: 1.5;
  transform: translateX(-50%);
  pointer-events: none;
  backdrop-filter: blur(3px);
}

.retention-readout__time {
  color: var(--ink);
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  white-space: nowrap;
}

.retention-readout__gap {
  justify-self: end;
  color: var(--gold);
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.03em;
  white-space: nowrap;
}

.retention-readout__row {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 0.26rem;
  color: var(--ink-dim);
  white-space: nowrap;
}

.retention-readout__row em {
  overflow: hidden;
  min-width: 0;
  max-width: 5.4rem;
  font-style: normal;
  text-overflow: ellipsis;
}

.retention-readout__row b {
  color: var(--ink);
  font-weight: 700;
}

.retention-swatch {
  display: inline-block;
  width: 0.7rem;
  height: 0.42rem;
  flex: 0 0 auto;
}

.retention-swatch--ai {
  border-top: 2px solid var(--gold);
}

.retention-swatch--real {
  border-top: 2px dashed color-mix(in srgb, var(--ink-dim) 92%, var(--ink));
}

.retention-chart__hint {
  margin-top: 0.15rem;
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: 0.58rem;
  letter-spacing: 0.08em;
  line-height: 1.6;
  text-align: right;
}

@media (max-width: 640px) {
  .retention-chart__hint {
    font-size: 0.55rem;
  }

  .retention-readout {
    padding: 0.32rem 0.45rem;
    font-size: 0.56rem;
  }

  .retention-readout__time,
  .retention-readout__gap {
    font-size: 0.62rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .retention-band,
  .retention-point,
  .retention-dot,
  .retention-ring {
    transition: none;
  }

  .retention-dot {
    transform: scale(1);
  }
}

html[data-motion="reduced"] .retention-band,
html[data-motion="reduced"] .retention-point,
html[data-motion="reduced"] .retention-dot,
html[data-motion="reduced"] .retention-ring,
html[data-motion="static"] .retention-band,
html[data-motion="static"] .retention-point,
html[data-motion="static"] .retention-dot,
html[data-motion="static"] .retention-ring {
  transition: none;
}

html[data-motion="reduced"] .retention-point,
html[data-motion="reduced"] .retention-dot,
html[data-motion="static"] .retention-point,
html[data-motion="static"] .retention-dot {
  transform: scale(1);
}
</style>
