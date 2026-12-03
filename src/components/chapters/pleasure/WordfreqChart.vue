<script setup>
/**
 * WordfreqChart —— 证物 2-1 的单张词频图（红果气泡图 / 抖音词云）。
 *
 * 数据来自参考页 wordfreq_hongguo_interactive.html /
 * wordfreq_douyin_interactive.html 的真实 DOM：气泡的 left/top/尺寸/颜色/
 * 字号、词条的位置/字号/颜色全部原样保留，并使用参考页的 1240 × 1000 画布
 * 坐标与 900 × 620（气泡）/ 1000 × 560（词云）绘图区。
 *
 * 桌面：整幅 1240 × 1000 按卡片宽度等比缩放（ResizeObserver），完整呈现；
 * 窄屏：整页不再缩到不可读，标题/图例/发现/来源改为项目正文级排版，
 *       仅绘图区等比缩放并允许在面板内左右滑动，页面本身无横向溢出。
 * 交互：气泡 hover 1.28、词 hover 1.42、Ctrl/⌘ + 滚轮缩放、+/-/复位。
 * 不加载参考页的 analytics，也不依赖任何外部图片或网络资源。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps({
  chart: {
    type: Object,
    required: true,
  },
})

const MIN_ZOOM = 0.6
const MAX_ZOOM = 2.4
const NARROW_BREAKPOINT = 720

const rootRef = ref(null)
const scrollRef = ref(null)
const width = ref(0)
const zoom = ref(1)
const measured = ref(false)

let resizeObserver = null

const chart = computed(() => props.chart)
const canvas = computed(() => chart.value.canvas)
const isBubbles = computed(() => chart.value.kind === 'bubbles')
const narrow = computed(() => measured.value && width.value > 0 && width.value < NARROW_BREAKPOINT)

/** 桌面整幅等比缩放；窄屏由 CSS 改成流式排版。 */
const posterScale = computed(() => {
  if (!width.value) return 1
  return Math.min(1, width.value / 1240)
})

/** 窄屏只缩放绘图区，保证气泡 / 词条仍有可读字号。 */
const plotFit = computed(() => {
  if (!narrow.value) return 1
  const inner = Math.max(width.value - 2, chart.value.plotMinWidth || 560)
  return Math.min(1, inner / canvas.value.width)
})

const plotWidth = computed(() => Math.round(canvas.value.width * plotFit.value))
const plotHeight = computed(() => Math.round(canvas.value.height * plotFit.value))
const plotScale = computed(() => plotFit.value * zoom.value)

const stageHeight = computed(() =>
  narrow.value ? null : `${Math.round(1000 * posterScale.value)}px`,
)

const panelHeight = computed(() =>
  narrow.value ? `${plotHeight.value + 2}px` : `${chart.value.panelHeight}px`,
)

const zoomLabel = computed(() => `${Math.round(zoom.value * 100)}%`)

function bubbleStyle(bubble) {
  return {
    left: `${bubble.x}px`,
    top: `${bubble.y}px`,
    width: `${bubble.size}px`,
    height: `${bubble.size}px`,
    background: bubble.color,
    fontSize: `${bubble.fontSize}px`,
  }
}

function wordStyle(word) {
  return {
    left: `${word.x}px`,
    top: `${word.y}px`,
    fontSize: `${word.size}px`,
    color: word.color,
  }
}

function measure() {
  const el = rootRef.value
  if (!el) return
  const next = el.clientWidth
  const wasNarrow = narrow.value
  width.value = next
  measured.value = true
  if (next > 0 && (!wasNarrow || !narrow.value)) {
    nextTick(centerScroll)
  }
}

function centerScroll() {
  const el = scrollRef.value
  if (!el) return
  const max = el.scrollWidth - el.clientWidth
  if (max > 4) el.scrollLeft = max / 2
}

function zoomBy(delta) {
  const next = Math.round((zoom.value + delta) * 10) / 10
  zoom.value = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, next))
}

function resetZoom() {
  zoom.value = 1
  nextTick(centerScroll)
}

/** Ctrl/⌘ + 滚轮缩放；普通滚轮仍交给页面滚动。 */
function onWheel(event) {
  if (!event.ctrlKey && !event.metaKey) return
  event.preventDefault()
  zoomBy(event.deltaY < 0 ? 0.1 : -0.1)
}

onMounted(() => {
  measure()
  if (typeof ResizeObserver === 'function' && rootRef.value) {
    resizeObserver = new ResizeObserver(() => measure())
    resizeObserver.observe(rootRef.value)
  } else {
    window.addEventListener('resize', measure)
  }
  const el = scrollRef.value
  if (el) el.addEventListener('wheel', onWheel, { passive: false })
})

onBeforeUnmount(() => {
  if (resizeObserver) {
    resizeObserver.disconnect()
    resizeObserver = null
  } else {
    window.removeEventListener('resize', measure)
  }
  const el = scrollRef.value
  if (el) el.removeEventListener('wheel', onWheel)
})
</script>

<template>
  <figure ref="rootRef" class="wf">
    <figcaption class="wf__bar">
      <span class="wf__tag">
        {{ chart.label }}
        <b class="wf__count">{{ chart.meta }}</b>
      </span>

      <div class="wf__tools" role="group" :aria-label="`${chart.label}词频图缩放工具`">
        <button type="button" class="wf__btn" title="放大" aria-label="放大" @click="zoomBy(0.2)">
          +
        </button>
        <button type="button" class="wf__btn" title="缩小" aria-label="缩小" @click="zoomBy(-0.2)">
          −
        </button>
        <button
          type="button"
          class="wf__btn wf__btn--reset"
          title="复位到 100%"
          aria-label="复位到 100%"
          @click="resetZoom"
        >
          复位
        </button>
        <span class="wf__zoom" aria-live="polite">{{ zoomLabel }}</span>
      </div>
    </figcaption>

    <div class="wf__stage" :style="stageHeight ? { height: stageHeight } : null">
      <div
        class="wf__poster"
        :class="{ 'is-narrow': narrow }"
        :style="narrow ? null : { transform: `scale(${posterScale})` }"
      >
        <span class="wf__wm" aria-hidden="true">{{ chart.watermark }}</span>

        <div class="wf__page">
          <p class="wf__chap">{{ chart.kicker }}</p>
          <h4 class="wf__title">{{ chart.title }}</h4>
          <p class="wf__sub">{{ chart.subtitle }}</p>
          <div class="wf__hr" aria-hidden="true"></div>

          <div class="wf__panel" :style="{ height: panelHeight }">
            <div ref="scrollRef" class="wf__scroll">
              <div
                class="wf__plot"
                :style="{ width: `${plotWidth}px`, height: `${plotHeight}px` }"
              >
                <div
                  class="wf__canvas"
                  :class="{ 'is-cloud': !isBubbles }"
                  :style="{
                    width: `${canvas.width}px`,
                    height: `${canvas.height}px`,
                    transform: `translateX(-50%) scale(${plotScale})`,
                  }"
                >
                  <template v-if="isBubbles">
                    <div
                      v-for="bubble in chart.bubbles"
                      :key="`${bubble.name}-${bubble.x}-${bubble.y}`"
                      class="wf__bub"
                      :style="bubbleStyle(bubble)"
                      :title="`${bubble.name}：${bubble.value} 部`"
                    >
                      <span class="wf__bub-name">{{ bubble.name }}</span>
                      <b class="wf__bub-value">{{ bubble.value }}</b>
                    </div>
                  </template>

                  <template v-else>
                    <span
                      v-for="word in chart.words"
                      :key="`${word.text}-${word.x}-${word.y}`"
                      class="wf__word"
                      :style="wordStyle(word)"
                      :title="`${word.text}（字号越大，出现频次越高）`"
                    >
                      {{ word.text }}
                    </span>
                  </template>
                </div>
              </div>
            </div>
          </div>

          <div class="wf__legend">
            <span>
              {{ chart.legend.head }}
              <b class="wf__legend-range">{{ chart.legend.range }}</b>
            </span>
            <span class="wf__gbar" aria-hidden="true"></span>
            <span>{{ chart.legend.desc }}</span>
          </div>

          <!-- eslint-disable-next-line vue/no-v-html -->
          <div class="wf__insight" v-html="chart.insightHtml"></div>
          <!-- eslint-disable-next-line vue/no-v-html -->
          <div class="wf__foot" v-html="chart.sourceHtml"></div>
        </div>
      </div>
    </div>

    <p class="wf__hint">
      悬停气泡／词组可放大查看 · Ctrl/⌘ + 滚轮缩放整图<span v-if="narrow"> · 面板内可左右滑动</span>
    </p>
  </figure>
</template>

<style scoped>
.wf {
  min-width: 0;
  margin: 0;
}

/* ============================================================
   项目纸卡上的工具条
   ============================================================ */

.wf__bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.45rem 0.85rem;
  margin-bottom: 0.55rem;
}

.wf__tag {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.22rem 0.7rem;
  border: 1px solid color-mix(in srgb, var(--gold) 42%, var(--line));
  border-radius: var(--radius-pill);
  background: color-mix(in srgb, var(--paper-2) 70%, transparent);
  color: color-mix(in srgb, var(--gold) 78%, var(--ink));
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.12em;
  line-height: 1.7;
}

.wf__tag::before {
  content: "";
  flex: 0 0 auto;
  width: 0.4rem;
  height: 0.4rem;
  background: var(--gold);
  transform: rotate(45deg);
}

.wf__count {
  color: color-mix(in srgb, var(--ink-dim) 72%, transparent);
  font-weight: 400;
  letter-spacing: 0.06em;
}

.wf__tools {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
}

.wf__btn {
  min-width: 1.85rem;
  height: 1.7rem;
  padding: 0 0.45rem;
  border: 1px solid color-mix(in srgb, var(--gold) 36%, var(--line));
  border-radius: 0.35rem;
  background: color-mix(in srgb, var(--paper-2) 66%, transparent);
  color: var(--ink);
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  line-height: 1;
  cursor: pointer;
  transition:
    background var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out),
    color var(--duration-fast) var(--ease-out);
}

.wf__btn:hover {
  border-color: color-mix(in srgb, var(--gold) 62%, var(--line));
  background: color-mix(in srgb, var(--gold) 16%, var(--paper-2));
  color: color-mix(in srgb, var(--gold) 82%, var(--ink));
}

.wf__btn:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

.wf__btn--reset {
  padding-inline: 0.55rem;
  font-family: var(--font-mono);
  font-size: 0.625rem;
  letter-spacing: 0.08em;
}

.wf__zoom {
  min-width: 2.7em;
  color: color-mix(in srgb, var(--gold) 68%, var(--ink-dim));
  font-family: var(--font-mono);
  font-size: 0.625rem;
  letter-spacing: 0.06em;
  text-align: right;
}

/* 深色画布装进纸卡：留一圈卡纸边。 */
.wf__stage {
  position: relative;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--gold) 32%, var(--line));
  border-radius: var(--radius-card);
  background: #2b2418;
  box-shadow:
    var(--shadow-1),
    inset 0 1px 0 color-mix(in srgb, var(--paper) 30%, transparent);
}

.wf__stage > .wf__poster {
  transform-origin: top left;
}

/* ============================================================
   参考页 1240 × 1000 画面（样式与参考 HTML 一一对应）
   ============================================================ */

.wf__poster {
  position: relative;
  width: 1240px;
  height: 1000px;
  color: #e8d7ad;
  font-family: "PingFang SC", "Hiragino Sans GB", var(--font-sans);
  background:
    radial-gradient(ellipse at 45% 0%, rgba(180, 59, 50, 0.1), transparent 62%),
    repeating-linear-gradient(0deg, rgba(225, 166, 74, 0.022) 0 1px, transparent 1px 4px),
    #2b2418;
}

.wf__poster.is-narrow {
  width: 100%;
  height: auto;
  min-height: 0;
}

.wf__page {
  position: relative;
  height: 100%;
  padding: 38px 56px;
}

.wf__poster.is-narrow .wf__page {
  height: auto;
  padding: 1.15rem 0.9rem 1rem;
}

.wf__wm {
  position: absolute;
  top: 0;
  right: 56px;
  color: rgba(225, 166, 74, 0.055);
  font: bold 190px Georgia, serif;
  pointer-events: none;
}

.wf__poster.is-narrow .wf__wm {
  top: -0.4rem;
  right: 0.5rem;
  font-size: 84px;
}

.wf__chap {
  margin-bottom: 12px;
  color: #c9a24a;
  font-size: 12px;
  letter-spacing: 4px;
  text-align: center;
}

.wf__title {
  color: #f0e2c0;
  font-family: "Songti SC", "STSong", var(--font-serif);
  font-size: 34px;
  font-weight: 400;
  letter-spacing: 5px;
  line-height: 1.35;
  text-align: center;
}

.wf__sub {
  margin-top: 9px;
  color: #a08a60;
  font-size: 12px;
  letter-spacing: 2px;
  text-align: center;
}

.wf__hr {
  width: 80px;
  height: 1px;
  margin: 16px auto 18px;
  background: linear-gradient(90deg, transparent, #c9a24a, transparent);
}

.wf__panel {
  position: relative;
  overflow: hidden;
  border: 1px solid rgba(225, 166, 74, 0.28);
  border-radius: 10px;
  background: linear-gradient(160deg, rgba(58, 49, 32, 0.72), rgba(43, 36, 24, 0.55));
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.25) inset;
}

.wf__scroll {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.wf__poster.is-narrow .wf__scroll {
  overflow-x: auto;
  overflow-y: hidden;
  overscroll-behavior-x: contain;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
}

.wf__poster.is-narrow .wf__scroll::-webkit-scrollbar {
  display: none;
  width: 0;
  height: 0;
}

/* 绘图区：900 × 620 / 1000 × 560，坐标原样来自参考页。 */
.wf__plot {
  position: relative;
  margin: 0 auto;
}

.wf__poster.is-narrow .wf__plot {
  overflow: hidden;
}

.wf__canvas {
  position: absolute;
  top: 0;
  left: 50%;
  transform-origin: top center;
}

/* ============================================================
   气泡图（.bub）
   ============================================================ */

.wf__bub {
  position: absolute;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: #fff3d8;
  font-weight: 600;
  line-height: 1.25;
  text-align: center;
  text-shadow: 0 1px 2px rgba(90, 30, 15, 0.55);
  box-shadow:
    0 0 0 1px rgba(0, 0, 0, 0.28) inset,
    0 2px 8px rgba(0, 0, 0, 0.35);
  transform: translate(-50%, -50%);
  cursor: pointer;
  transition:
    transform 0.2s cubic-bezier(0.2, 0.7, 0.3, 1.45),
    box-shadow 0.2s,
    filter 0.2s;
}

.wf__bub-name {
  display: block;
}

.wf__bub-value {
  display: block;
  font-family: Georgia, serif;
  font-size: 0.82em;
  font-weight: 400;
  opacity: 0.82;
}

.wf__bub:hover {
  z-index: 99;
  filter: brightness(1.12);
  box-shadow:
    0 0 0 2px rgba(255, 232, 170, 0.95),
    0 10px 26px rgba(0, 0, 0, 0.65);
  transform: translate(-50%, -50%) scale(1.28);
}

/* ============================================================
   词云（.cloud span）
   ============================================================ */

.wf__word {
  position: absolute;
  color: inherit;
  font-family: "Songti SC", "STSong", var(--font-serif);
  font-weight: 700;
  letter-spacing: 1px;
  white-space: nowrap;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.45);
  transform: translate(-50%, -50%);
  cursor: pointer;
  transition:
    transform 0.2s cubic-bezier(0.2, 0.7, 0.3, 1.45),
    text-shadow 0.2s,
    color 0.2s;
}

.wf__word:hover {
  z-index: 99;
  color: #fff6df !important;
  text-shadow:
    0 0 18px rgba(232, 176, 74, 0.9),
    0 2px 8px rgba(0, 0, 0, 0.6);
  transform: translate(-50%, -50%) scale(1.42);
}

/* ============================================================
   图例 / 核心发现 / 数据来源
   ============================================================ */

.wf__legend {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.35rem 26px;
  margin-top: 12px;
  color: #c9b184;
  font-size: 11.5px;
}

.wf__legend-range {
  color: #e8b04a;
  font-weight: 400;
}

.wf__gbar {
  display: inline-block;
  width: 220px;
  height: 10px;
  border: 1px solid rgba(225, 166, 74, 0.35);
  border-radius: 5px;
  background: linear-gradient(90deg, #b43b32, #cc623b, #d98f3d, #e1a64a);
}

.wf__insight {
  margin-top: 8px;
  padding: 10px 14px;
  border-left: 3px solid #cc623b;
  background: rgba(180, 59, 50, 0.1);
  color: #e0cba0;
  font-size: 11px;
  line-height: 1.85;
}

.wf__insight :deep(b) {
  color: #e8b04a;
  font-weight: 600;
}

.wf__foot {
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid rgba(225, 166, 74, 0.22);
  color: #9a8256;
  font-size: 10.5px;
  line-height: 1.85;
}

.wf__foot :deep(b) {
  color: #c9a24a;
  font-weight: 400;
}

/* ============================================================
   窄屏：文字改为项目正文级排版，绘图区单独缩放
   ============================================================ */

.wf__poster.is-narrow .wf__chap {
  margin-bottom: 0.5rem;
  font-size: 0.625rem;
  letter-spacing: 0.2em;
}

.wf__poster.is-narrow .wf__title {
  font-family: var(--font-serif);
  font-size: 1.05rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  line-height: 1.5;
}

.wf__poster.is-narrow .wf__sub {
  margin-top: 0.4rem;
  font-size: 0.68rem;
  letter-spacing: 0.04em;
  line-height: 1.7;
}

.wf__poster.is-narrow .wf__hr {
  margin: 0.8rem auto 0.9rem;
}

.wf__poster.is-narrow .wf__panel {
  border-radius: 8px;
}

.wf__poster.is-narrow .wf__legend {
  justify-content: flex-start;
  gap: 0.3rem 0.75rem;
  margin-top: 0.7rem;
  font-size: 0.64rem;
  line-height: 1.6;
}

.wf__poster.is-narrow .wf__gbar {
  width: 120px;
  height: 8px;
}

.wf__poster.is-narrow .wf__insight {
  margin-top: 0.6rem;
  padding: 0.55rem 0.7rem;
  font-size: 0.72rem;
  line-height: 1.85;
}

.wf__poster.is-narrow .wf__foot {
  margin-top: 0.75rem;
  padding-top: 0.6rem;
  font-size: 0.62rem;
  line-height: 1.8;
}

/* ============================================================
   图下提示
   ============================================================ */

.wf__hint {
  margin-top: 0.5rem;
  color: color-mix(in srgb, var(--ink-dim) 76%, transparent);
  font-family: var(--font-mono);
  font-size: 0.625rem;
  letter-spacing: 0.04em;
  line-height: 1.65;
}

@media (max-width: 720px) {
  .wf__bar {
    margin-bottom: 0.45rem;
  }

  .wf__hint {
    margin-top: 0.4rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .wf__bub,
  .wf__word,
  .wf__btn {
    transition: none;
  }
}
</style>
