<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import BoundaryEvidence from './BoundaryEvidence.vue'
import { CHASE } from '@/data/timeline.js'
import { useReducedMotion } from '@/composables/useReducedMotion.js'

/**
 * 证物6.1 · 规则渐明（CHASE）
 *
 * 折线 / 阶梯图，SVG viewBox 900 × 580：
 * - 红线 = 技术 / 乱象（原始 cubic 曲线），墨线 = 规则 / 治理（五级台阶）；
 * - 五个治理节点是墨线台阶的转折点：圆点 + 垂直铅垂线 + 一张小纸卡
 *   （日期 / 政策名两行 / 小标签）；卡片横排挂在图下方，
 *   末两个节点日期过近时，后一张卡片自动挂到墨线上方，避免重叠；
 * - 节点随墨线推演逐个出现：每个节点记录「墨线走到该台阶顶端」的弧长比例，
 *   线未到达时圆点 / 铅垂线 / 卡片整体隐藏，到达后淡入；
 *   回退或重播时重新隐藏，100% 时五个全部可见；
 * - 红线与墨线共用同一 progress：两条线各按自身路径总长做
 *   stroke-dasharray / stroke-dashoffset 描绘，自动推演、暂停与拖滑杆时
 *   一起露头、一起推进，不再让墨线静态出现；
 * - 技术事件的文字位置由 CHASE.events 的 p / dy / anchor 决定，
 *   落在 path.getPointAtLength 的真实坐标上；
 * - 年份刻度在图底，滑杆与自动推演保留，旁白换成 CHASE.note 一句固定解释。
 *
 * 自动推演：挂载约 500ms 后开始，90ms / 步，红墨两线同步推进；
 * 拖 range 或按暂停即由用户接管。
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
/* 几何                                                               */
/* ------------------------------------------------------------------ */

const X0 = 70
const X1 = 860
const AXIS_Y = 540
const YEAR_START = 2023
// 2023.00 → X0，2026.99 → X1；2026 年 9 月的节点落在图内而不是被裁掉
const YEAR_SPAN = 3.99

// 墨线起点与五级台阶（台阶高度固定，保证五张卡片都能放下）
const RULE_BASE_Y = 440
const RULE_LEVELS = [420, 400, 380, 360, 340]

// 节点卡片（用户坐标，随 viewBox 等比缩放）
const CARD_W = 132
const CARD_H = 66
const CARD_ROW_Y = 456
const CARD_ABOVE_GAP = 16

const STEP_MS = 90
const AUTO_DELAY = 500

const TECH_PATH =
  'M 70 440 C 108.5 426.7, 150.4 416.7, 185.5 400 ' +
  'C 220.6 383.3, 281.8 373.3, 350.5 340 ' +
  'C 419.3 306.7, 513.1 242, 598 200 ' +
  'C 682.9 158, 772.7 101.3, 860 88'

function round2(value) {
  return Math.round(value * 100) / 100
}

function xOf(year) {
  const ratio = (Number(year) - YEAR_START) / YEAR_SPAN
  return round2(X0 + Math.min(1, Math.max(0, ratio)) * (X1 - X0))
}

/* ------------------------------------------------------------------ */
/* 规则 / 治理线：五级台阶 + 每个节点的卡片位置                        */
/* ------------------------------------------------------------------ */

const ruleGeometry = computed(() => {
  const source = data.value.nodes || []
  const parts = [`M ${X0} ${RULE_BASE_Y}`]
  const points = []
  let py = RULE_BASE_Y
  let length = 0
  let cursorX = X0

  source.forEach((node, index) => {
    const x = xOf(node.year)
    const level = RULE_LEVELS[Math.min(index, RULE_LEVELS.length - 1)]
    parts.push(`L ${x} ${py}`, `L ${x} ${level}`)
    // 墨线是折线：按「横移 + 竖移」累加真实路径长度，
    // 供 stroke-dasharray / dashoffset 与红线共用同一 progress 描绘。
    length += Math.abs(x - cursorX) + Math.abs(level - py)
    cursorX = x
    // reach = 墨线走到本节点台阶顶端时的累计弧长；稍后换算成 0–1 比例，
    // 与 stroke-dashoffset 的 progress 共用同一把尺子。
    points.push({ ...node, index, x, y: level, reach: length })
    py = level
  })

  parts.push(`L ${X1} ${py}`)
  length += Math.abs(X1 - cursorX)

  // 卡片横向居中挂在节点正下方；与前一张横排卡片重叠时改挂墨线上方。
  let previousRight = Number.NEGATIVE_INFINITY
  const maxCardX = 680
  const nodes = points.map((point) => {
    // 最后一个节点靠右，卡片需向内收，避免被 SVG 画布裁掉。
    const cardX = Math.min(maxCardX, Math.max(6, round2(point.x - CARD_W / 2)))
    const above = cardX < previousRight + 8
    const cardY = above ? round2(point.y - CARD_H - CARD_ABOVE_GAP) : CARD_ROW_Y
    if (!above) previousRight = cardX + CARD_W
    return {
      ...point,
      cardX,
      cardY,
      above,
      plumbY2: above ? cardY + CARD_H : cardY,
      // 节点显隐阈值：墨线走到这里才浮出；总长为 0 时退回 0，避免 NaN。
      at: length > 0 ? Math.min(1, Math.max(0, point.reach / length)) : 0,
    }
  })

  return { d: parts.join(' '), nodes, length: round2(length) }
})

const ruleNodes = computed(() => ruleGeometry.value.nodes)

/* ------------------------------------------------------------------ */
/* 状态                                                               */
/* ------------------------------------------------------------------ */

const techPathEl = ref(null)

const pct = ref(isReducedMotion.value ? 100 : 0)
const playing = ref(false)
const techLength = ref(0)
const techPoints = ref([])

let ticker = 0
let autoTimer = 0
let measureFrame = 0
let disposed = false

const progress = computed(() => Math.min(1, Math.max(0, pct.value / 100)))

const techEvents = computed(() => data.value.events || [])

const renderedEvents = computed(() => {
  const points = techPoints.value
  if (points.length !== techEvents.value.length) return []
  return techEvents.value
    .map((event, index) => ({ ...event, index, point: points[index] }))
    .filter((event) => event.point)
})

// 红墨两线共用同一 progress：按各自路径总长换算 dashoffset，
// 自动推演、暂停、拖滑杆时两条线始终同步露头、同步收尾。
function revealDashStyle(total) {
  if (!total) return {}
  return {
    strokeDasharray: `${total}`,
    strokeDashoffset: `${total * (1 - progress.value)}`,
  }
}

const techDashStyle = computed(() => revealDashStyle(techLength.value))
const ruleDashStyle = computed(() => revealDashStyle(ruleGeometry.value.length))

const svgTitleId = computed(() => `${data.value.anchor || 'ev5'}-svg-title`)
const showHead = computed(
  () => Boolean(data.value.head) && data.value.head !== data.value.title,
)

function isEventVisible(event) {
  return progress.value + 1e-6 >= event.p
}

// 节点与红线事件共用 progress：墨线走到该节点的弧长阈值才显形，
// 拖滑杆回退 / 重播时 pct 变小，class 随之撤掉，节点跟着线一起缩回去。
function isNodeVisible(node) {
  return progress.value + 1e-6 >= node.at
}

function labelDy(event) {
  return typeof event.dy === 'number' && event.dy !== 0 ? event.dy : -13
}

/* ------------------------------------------------------------------ */
/* 旁白 / 按钮文案                                                     */
/* ------------------------------------------------------------------ */

const noteText = computed(() => data.value.note?.text || '')
const rangeText = computed(() => `${Math.round(progress.value * 100)}%`)

// 图内文字是 SVG 且 aria-hidden，这里给读屏保留一份完整节点摘要
const techSummary = computed(() => techEvents.value.map((event) => event.txt).join('；'))
const ruleSummary = computed(() =>
  ruleNodes.value
    .map((node) => `${node.date}${node.name.join('')} · ${node.tag}`)
    .join('；'),
)

const playLabel = computed(() => {
  if (playing.value) return data.value.play.playing
  if (pct.value >= 100) return data.value.play.done
  return data.value.play.idle
})

/* ------------------------------------------------------------------ */
/* 红线路径测量：技术事件必须落在真实 path 上                          */
/* ------------------------------------------------------------------ */

function measurePaths() {
  const tech = techPathEl.value
  if (!tech) return false
  if (
    typeof tech.getTotalLength !== 'function' ||
    typeof tech.getPointAtLength !== 'function'
  ) {
    return false
  }

  try {
    const total = tech.getTotalLength()
    if (!Number.isFinite(total) || total <= 0) return false

    techLength.value = total
    techPoints.value = techEvents.value.map((event) => {
      const at = Math.min(1, Math.max(0, event.p)) * total
      const point = tech.getPointAtLength(at)
      return { x: point.x, y: point.y }
    })
    return true
  } catch (error) {
    // 无布局环境（如预渲染）下 getTotalLength 不可用：保留轴线与五张治理卡，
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
      <div class="chase__head" :class="{ 'chase__head--legend': !showHead }">
        <b v-if="showHead" class="chase__title">{{ data.head }}</b>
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
            viewBox="0 0 900 580"
            preserveAspectRatio="xMidYMid meet"
            role="img"
            :aria-labelledby="svgTitleId"
          >
            <title :id="svgTitleId">{{ data.title }}</title>
            <desc>{{ data.leadText }}</desc>

            <!-- 年份刻度 -->
            <g aria-hidden="true">
              <line
                class="chase__axis"
                :x1="X0"
                :x2="X1"
                :y1="AXIS_Y"
                :y2="AXIS_Y"
              />
              <g v-for="year in data.years" :key="`year-${year}`">
                <line
                  class="chase__tick"
                  :x1="xOf(year)"
                  :x2="xOf(year)"
                  :y1="AXIS_Y"
                  :y2="AXIS_Y + 6"
                />
                <text
                  class="chase__year"
                  :x="xOf(year)"
                  :y="AXIS_Y + 24"
                  text-anchor="middle"
                >
                  {{ year }}
                </text>
              </g>
            </g>

            <!-- 红线（技术 / 乱象）与墨线（规则 / 治理） -->
            <g aria-hidden="true">
              <path
                ref="techPathEl"
                class="chase__line chase__line--tech"
                :d="TECH_PATH"
                :style="techDashStyle"
              />
              <path
                class="chase__line chase__line--rule"
                :d="ruleGeometry.d"
                :style="ruleDashStyle"
              />
            </g>

            <!-- 五个规则 / 治理节点：圆点 + 铅垂线 + 纸卡，随墨线推进逐个淡入 -->
            <g
              v-for="node in ruleNodes"
              :key="node.id"
              class="chase__node"
              :class="{ 'is-visible': isNodeVisible(node) }"
              aria-hidden="true"
            >
              <line
                class="chase__plumb"
                :x1="node.x"
                :x2="node.x"
                :y1="node.y"
                :y2="node.plumbY2"
              />
              <circle
                class="chase__dot chase__dot--rule"
                :cx="node.x"
                :cy="node.y"
                r="5"
              />
              <g class="chase__card">
                <rect
                  class="chase__card-bg"
                  :x="node.cardX"
                  :y="node.cardY"
                  :width="CARD_W"
                  :height="CARD_H"
                  rx="4"
                />
                <text
                  class="chase__card-date"
                  :x="node.cardX + 9"
                  :y="node.cardY + 14"
                >
                  {{ node.date }}
                </text>
                <text
                  class="chase__card-name"
                  :x="node.cardX + 9"
                  :y="node.cardY + 29"
                >
                  {{ node.name[0] }}
                </text>
                <text
                  class="chase__card-name"
                  :x="node.cardX + 9"
                  :y="node.cardY + 42"
                >
                  {{ node.name[1] }}
                </text>
                <line
                  class="chase__card-bar"
                  :x1="node.cardX + 9"
                  :x2="node.cardX + 9"
                  :y1="node.cardY + 50"
                  :y2="node.cardY + 59"
                />
                <text
                  class="chase__card-tag"
                  :x="node.cardX + 15"
                  :y="node.cardY + 58"
                >
                  {{ node.tag }}
                </text>
              </g>
            </g>

            <!-- 技术 / 乱象事件 -->
            <g
              v-for="event in renderedEvents"
              :key="`event-${event.index}`"
              class="chase__event"
              :class="{ 'is-visible': isEventVisible(event) }"
              aria-hidden="true"
            >
              <circle
                class="chase__dot chase__dot--tech"
                :cx="event.point.x"
                :cy="event.point.y"
                r="5.5"
              />
              <text
                class="chase__label"
                :class="`chase__label--${event.line || 't'}`"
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
          :aria-valuetext="rangeText"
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

      <p class="chase__note">{{ noteText }}</p>

      <p class="sr-only">
        技术节点：{{ techSummary }}。治理节点：{{ ruleSummary }}。
      </p>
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
  --chase-card: color-mix(in srgb, var(--chase-paper) 90%, #fff);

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

/* 图表标题与证物标题同源时只在证物头上出现一次，这里只留图例 */
.chase__head--legend {
  justify-content: flex-end;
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
}

.chase__axis {
  stroke: color-mix(in srgb, var(--chase-ink) 26%, var(--chase-paper));
  stroke-width: 1.4;
}

.chase__tick {
  stroke: color-mix(in srgb, var(--chase-ink) 30%, var(--chase-paper));
  stroke-width: 1.4;
}

.chase__year {
  fill: var(--chase-dim);
  font-family: var(--font-serif);
  font-size: 13.5px;
  letter-spacing: 0.04em;
}

.chase__line {
  fill: none;
  stroke-width: 3.2;
  stroke-linecap: round;
  transition: stroke-dashoffset 120ms linear;
}

.chase__line--tech {
  stroke: var(--chase-red);
}

.chase__line--rule {
  stroke: var(--chase-ink);
}

/* ---------------- 规则节点卡片 ---------------- */

/* 节点跟随墨线进度显隐：线未到达时圆点 / 铅垂线 / 纸卡整体隐形并微微下沉，
   到达各自阈值后淡入。这里只做「状态切换」的过渡，不做一次性入场动画，
   所以回退 / 重播时节点会跟着线重新隐藏。 */
.chase__node {
  opacity: 0;
  transform: translateY(7px);
  transition:
    opacity 0.5s var(--ease-out),
    transform 0.5s var(--ease-out);
}

.chase__node.is-visible {
  opacity: 1;
  transform: translateY(0);
}

.chase__event {
  opacity: 0;
  transition: opacity 0.45s ease-out;
}

.chase__event.is-visible {
  opacity: 1;
}

.chase__plumb {
  stroke: color-mix(in srgb, var(--chase-ink) 52%, var(--chase-paper));
  stroke-width: 1;
  stroke-dasharray: 3 3;
}

.chase__dot {
  fill: var(--chase-red);
}

.chase__dot--rule {
  fill: var(--chase-ink);
  stroke: var(--chase-card);
  stroke-width: 2;
}

.chase__card-bg {
  fill: var(--chase-card);
  stroke: color-mix(in srgb, var(--chase-ink) 22%, transparent);
  stroke-width: 1;
}

.chase__card-date {
  fill: color-mix(in srgb, var(--chase-ink) 62%, var(--chase-paper));
  font-family: var(--font-serif);
  font-size: 9.5px;
  letter-spacing: 0.02em;
}

.chase__card-name {
  fill: var(--chase-ink);
  font-family: var(--font-serif);
  font-size: 10px;
  letter-spacing: 0.01em;
}

.chase__card-bar {
  stroke: var(--chase-red);
  stroke-width: 2;
  stroke-linecap: round;
}

.chase__card-tag {
  fill: var(--chase-red);
  font-family: var(--font-serif);
  font-size: 9.5px;
  letter-spacing: 0.02em;
}

.chase__label {
  fill: var(--chase-dim);
  font-family: var(--font-serif);
  font-size: 13.5px;
  letter-spacing: 0.01em;
  /* 红线穿过文字时用纸色描边压住线，避免字与线叠在一起 */
  paint-order: stroke fill;
  stroke: var(--chase-paper);
  stroke-width: 2.6px;
  stroke-linejoin: round;
}

.chase__label--t {
  fill: var(--chase-red);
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
  min-height: 2.2em;
  margin-top: 0.6rem;
  color: color-mix(in srgb, var(--chase-ink) 76%, var(--chase-paper));
  font-size: clamp(0.86rem, 0.2vw + 0.8rem, 0.96rem);
  line-height: 1.85;
  overflow-wrap: anywhere;
}

@media (max-width: 899px) {
  /* 五张卡片的画面需要横向空间：窄屏保留可横向滑动的画布 */
  .chase__canvas {
    min-width: 860px;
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
