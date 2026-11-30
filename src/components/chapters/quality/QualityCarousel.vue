<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { QUALITY_PLATFORMS } from '@/data/chapters/qualityCases.js'
import { CAROUSEL } from '@/data/chapters/quality.js'
import { useReducedMotion } from '@/composables/useReducedMotion.js'

/**
 * 06 高质量内容 · 爆款案例轮播（全自动跨平台）
 *
 * - 红果短剧 8 部 + 抖音 8 部，全部进入同一条自动播放轨道，无需手动切页；
 * - 约 4s 自动推进一组；桌面 3 / 平板 2 / 移动 1 张一组；
 * - 鼠标进入任意卡片或键盘聚焦时暂停，并显示该卡完整简介浮层；
 * - 离开卡片 / 失焦后恢复；页面不可见或 prefers-reduced-motion 时暂停；
 * - 减弱动效模式下 16 部全部平铺展开，避免只能看到第一组；
 * - 平台名称只作非交互分组标识，不提供箭头、页码点或可点击 tab；
 * - 移动端不依赖手动切页，点按卡片可暂停阅读完整简介。
 *
 * 简介只在浮层中显示，不在页面正文铺开；案例标题与简介不改写。
 */

const AUTO_INTERVAL = 4000

const { isReducedMotion } = useReducedMotion()

const tabs = QUALITY_PLATFORMS
const perView = ref(1)
const page = ref(0)
const documentVisible = ref(true)
const canHover = ref(true)

const hoveredId = ref(0)
const focusedId = ref(0)
const pinnedId = ref(0)

const rootRef = ref(null)
const viewportRef = ref(null)

let mqWide = null
let mqMid = null
let mqHover = null
let resizeObserver = null
let resizeFrame = 0
let lastWidth = 0
let autoTimer = 0
let mounted = false
let onWideChange = null
let onMidChange = null
let onHoverChange = null

function pad2(value) {
  return String(value).padStart(2, '0')
}

const slides = computed(() => {
  const size = Math.max(1, perView.value)
  const list = []

  for (const platform of tabs) {
    const cases = platform.cases || []
    const groupCount = Math.ceil(cases.length / size)
    for (let start = 0; start < cases.length; start += size) {
      const group = cases.slice(start, start + size)
      list.push({
        key: `${platform.id}-${start}`,
        platformId: platform.id,
        platformLabel: platform.label,
        groupIndex: Math.floor(start / size) + 1,
        groupCount,
        cases: group,
      })
    }
  }

  return list
})

const pageCount = computed(() => slides.value.length)
const currentSlide = computed(
  () => slides.value[Math.min(page.value, Math.max(0, pageCount.value - 1))] || null,
)
const activeGroupId = computed(
  () => currentSlide.value?.platformId || tabs[0]?.id || '',
)
const totalCases = computed(() =>
  tabs.reduce((sum, platform) => sum + (platform.cases?.length || 0), 0),
)
const platformSummary = computed(() =>
  tabs.map((platform) => `${platform.label} ${pad2(platform.cases?.length || 0)}`).join(' · '),
)

const autoPaused = computed(
  () =>
    isReducedMotion.value ||
    !documentVisible.value ||
    Boolean(hoveredId.value) ||
    Boolean(focusedId.value) ||
    Boolean(pinnedId.value) ||
    pageCount.value <= 1,
)

const openId = computed(
  () => hoveredId.value || focusedId.value || pinnedId.value || 0,
)

function isOpen(item) {
  return openId.value === item.index
}

function cardPanelId(item) {
  return `quality-case-${item.index}`
}

function closeOverlay() {
  hoveredId.value = 0
  focusedId.value = 0
  pinnedId.value = 0
}

function clearAutoTimer() {
  if (!autoTimer) return
  clearTimeout(autoTimer)
  autoTimer = 0
}

function scheduleAuto() {
  clearAutoTimer()
  if (!mounted || autoPaused.value) return
  autoTimer = window.setTimeout(() => {
    autoTimer = 0
    if (!mounted || autoPaused.value) return
    const total = pageCount.value
    if (total <= 1) return
    setPage((page.value + 1) % total, 'auto')
    scheduleAuto()
  }, AUTO_INTERVAL)
}

function scrollToPage(index, behavior = 'smooth') {
  if (isReducedMotion.value) return
  const viewport = viewportRef.value
  if (!viewport) return
  const left = index * viewport.clientWidth
  const mode = behavior || 'smooth'
  try {
    viewport.scrollTo({ left, behavior: mode })
  } catch (error) {
    viewport.scrollLeft = left
  }
}

function setPage(index, behavior = 'smooth') {
  const total = pageCount.value
  if (!total) return
  const next = ((index % total) + total) % total
  const wrapped =
    (page.value === total - 1 && next === 0) ||
    (page.value === 0 && next === total - 1)
  page.value = next
  const mode = behavior === 'auto' || wrapped ? 'auto' : behavior
  scrollToPage(next, mode)
}

function handleCardEnter(item) {
  if (!canHover.value) return
  hoveredId.value = item.index
}

function handleCardLeave(item) {
  if (!canHover.value) return
  if (hoveredId.value === item.index) hoveredId.value = 0
}

function handleCardFocusIn(item) {
  hoveredId.value = 0
  focusedId.value = item.index

  if (isReducedMotion.value) return
  const target = slides.value.findIndex((slide) =>
    slide.cases.some((entry) => entry.index === item.index),
  )
  if (target < 0 || target === page.value) return
  page.value = target
  nextTick(() => scrollToPage(target, 'auto'))
}

function handleCardFocusOut(item, event) {
  if (event.relatedTarget && event.currentTarget?.contains(event.relatedTarget)) return
  if (focusedId.value === item.index) focusedId.value = 0
  if (pinnedId.value === item.index) pinnedId.value = 0
}

function handleCardClick(item) {
  if (canHover.value) return

  if (pinnedId.value === item.index) {
    pinnedId.value = 0
    focusedId.value = 0
    const active = document.activeElement
    if (active?.closest?.('[data-quality-card]')) active.blur()
    return
  }

  pinnedId.value = item.index
}

function handleRootPointerDown(event) {
  if (event.target?.closest?.('[data-quality-card]')) return
  if (!pinnedId.value) return

  pinnedId.value = 0
  const active = document.activeElement
  if (rootRef.value?.contains(active) && active?.closest?.('[data-quality-card]')) {
    active.blur()
  }
}

function handleDocumentPointerDown(event) {
  if (!rootRef.value) return
  if (rootRef.value.contains(event.target)) return
  closeOverlay()
  const active = document.activeElement
  if (rootRef.value.contains(active) && active?.closest?.('[data-quality-card]')) {
    active.blur()
  }
}

function handleKeydown(event) {
  if (event.key !== 'Escape') return
  const active = document.activeElement
  if (rootRef.value?.contains(active) && active?.closest?.('[data-quality-card]')) {
    active.blur()
  }
  closeOverlay()
}

function syncPerView() {
  const next = mqWide?.matches ? 3 : mqMid?.matches ? 2 : 1
  if (!next || next === perView.value) return

  const anchor = slides.value[page.value]?.cases?.[0]?.index || 0
  perView.value = next

  nextTick(() => {
    const target = Math.max(
      0,
      slides.value.findIndex((slide) =>
        slide.cases.some((entry) => entry.index === anchor),
      ),
    )
    page.value = target
    scrollToPage(target, 'auto')
    scheduleAuto()
  })
}

function handleResize(entries) {
  const width = entries[0]?.contentRect?.width || 0
  if (!width) return
  if (!lastWidth) {
    lastWidth = width
    return
  }
  if (Math.abs(width - lastWidth) < 2) return
  lastWidth = width

  if (isReducedMotion.value) return
  if (resizeFrame) cancelAnimationFrame(resizeFrame)
  resizeFrame = requestAnimationFrame(() => {
    resizeFrame = 0
    scrollToPage(page.value, 'auto')
  })
}

function handleVisibilityChange() {
  documentVisible.value = document.visibilityState !== 'hidden'
}

watch(
  [hoveredId, focusedId, pinnedId, documentVisible, isReducedMotion, pageCount],
  () => scheduleAuto(),
  { flush: 'sync' },
)

watch(isReducedMotion, (reduced) => {
  const viewport = viewportRef.value
  if (!viewport) return
  nextTick(() => {
    if (reduced) {
      viewport.scrollLeft = 0
    } else {
      scrollToPage(page.value, 'auto')
    }
    scheduleAuto()
  })
})

onMounted(() => {
  mounted = true
  mqWide = window.matchMedia('(min-width: 1280px)')
  mqMid = window.matchMedia('(min-width: 700px)')
  mqHover = window.matchMedia('(hover: hover) and (pointer: fine)')

  canHover.value = mqHover.matches
  documentVisible.value = document.visibilityState !== 'hidden'
  perView.value = mqWide.matches ? 3 : mqMid.matches ? 2 : 1

  onWideChange = () => syncPerView()
  onMidChange = () => syncPerView()
  onHoverChange = () => {
    canHover.value = mqHover.matches
  }

  if (typeof mqWide.addEventListener === 'function') {
    mqWide.addEventListener('change', onWideChange)
    mqMid.addEventListener('change', onMidChange)
    mqHover.addEventListener('change', onHoverChange)
  } else {
    mqWide.addListener(onWideChange)
    mqMid.addListener(onMidChange)
    mqHover.addListener(onHoverChange)
  }

  if (typeof ResizeObserver === 'function' && viewportRef.value) {
    resizeObserver = new ResizeObserver(handleResize)
    resizeObserver.observe(viewportRef.value)
  }

  document.addEventListener('pointerdown', handleDocumentPointerDown)
  document.addEventListener('visibilitychange', handleVisibilityChange)

  scheduleAuto()
})

onBeforeUnmount(() => {
  mounted = false
  clearAutoTimer()

  if (typeof mqWide?.removeEventListener === 'function') {
    mqWide.removeEventListener('change', onWideChange)
    mqMid.removeEventListener('change', onMidChange)
    mqHover.removeEventListener('change', onHoverChange)
  } else {
    mqWide?.removeListener?.(onWideChange)
    mqMid?.removeListener?.(onMidChange)
    mqHover?.removeListener?.(onHoverChange)
  }
  onWideChange = null
  onMidChange = null
  onHoverChange = null

  document.removeEventListener('pointerdown', handleDocumentPointerDown)
  document.removeEventListener('visibilitychange', handleVisibilityChange)

  resizeObserver?.disconnect()
  resizeObserver = null

  if (resizeFrame) {
    cancelAnimationFrame(resizeFrame)
    resizeFrame = 0
  }
})
</script>

<template>
  <section
    ref="rootRef"
    class="quality-carousel"
    :class="{ 'is-static': isReducedMotion }"
    aria-labelledby="quality-cases-title"
    aria-describedby="quality-carousel-hint"
    @pointerdown="handleRootPointerDown"
    @keydown="handleKeydown"
  >
    <header class="quality-carousel__head">
      <div class="quality-carousel__heading">
        <p class="quality-carousel__kicker">{{ CAROUSEL.kicker }}</p>
        <h3 id="quality-cases-title" class="quality-carousel__title">{{ CAROUSEL.title }}</h3>
      </div>

      <div class="quality-platforms" role="group" aria-label="平台分组">
        <template v-for="(platform, index) in tabs" :key="platform.id">
          <span
            class="quality-platforms__item"
            :class="{
              'is-current': !isReducedMotion && platform.id === activeGroupId,
            }"
          >
            <span class="quality-platforms__marker" aria-hidden="true"></span>
            <span class="quality-platforms__label">{{ platform.label }}</span>
            <span class="quality-platforms__count" aria-hidden="true">
              {{ pad2(platform.cases.length) }}
            </span>
          </span>
          <span
            v-if="index < tabs.length - 1"
            class="quality-platforms__sep"
            aria-hidden="true"
          >
            /
          </span>
        </template>
      </div>
    </header>

    <div class="quality-carousel__bar">
      <p id="quality-carousel-hint" class="quality-carousel__hint">
        {{ isReducedMotion ? CAROUSEL.staticHint : CAROUSEL.hint }}
      </p>
    </div>

    <div class="quality-carousel__panel">
      <div ref="viewportRef" class="quality-carousel__viewport">
        <div class="quality-carousel__track" :style="{ '--per-view': perView }">
          <div
            v-for="(slide, pageIndex) in slides"
            :key="slide.key"
            class="quality-carousel__page"
            role="group"
            :aria-roledescription="isReducedMotion ? undefined : '幻灯片'"
            :aria-label="`${slide.platformLabel}第 ${slide.groupIndex} 组，共 ${slide.groupCount} 组`"
          >
            <article
              v-for="item in slide.cases"
              :key="item.index"
              class="quality-card"
              :class="{ 'is-open': isOpen(item) }"
              tabindex="0"
              role="button"
              :aria-expanded="isOpen(item) ? 'true' : 'false'"
              :aria-controls="cardPanelId(item)"
              :aria-label="`${item.title}，${item.platform}，${isOpen(item) ? '剧情简介已展开' : '查看剧情简介'}`"
              data-quality-card
              @mouseenter="handleCardEnter(item)"
              @mouseleave="handleCardLeave(item)"
              @focusin="handleCardFocusIn(item)"
              @focusout="handleCardFocusOut(item, $event)"
              @click="handleCardClick(item)"
            >
              <div class="quality-card__poster">
                <img
                  class="quality-card__image"
                  :src="item.image"
                  :alt="`《${item.title}》封面`"
                  width="900"
                  height="1200"
                  loading="lazy"
                  decoding="async"
                />

                <span class="quality-card__no" aria-hidden="true">
                  NO.{{ pad2(item.index) }}
                </span>
                <span class="quality-card__platform" aria-hidden="true">{{ item.platform }}</span>
                <span class="quality-card__cue" aria-hidden="true">
                  {{ isOpen(item) ? '收起' : '简介' }}
                </span>

                <div
                  :id="cardPanelId(item)"
                  class="quality-card__synopsis"
                  role="group"
                  aria-label="完整剧情简介"
                >
                  <div class="quality-card__synopsis-head">
                    <p class="quality-card__synopsis-kicker">
                      {{ CAROUSEL.synopsisKicker }} · {{ item.platform }}
                    </p>
                    <span class="quality-card__synopsis-close" aria-hidden="true">×</span>
                  </div>
                  <p class="quality-card__synopsis-title">{{ item.title }}</p>
                  <p v-if="isOpen(item)" class="quality-card__synopsis-text">{{ item.synopsis }}</p>
                  <span class="quality-card__synopsis-hint">{{ CAROUSEL.synopsisHint }}</span>
                </div>
              </div>

              <div class="quality-card__caption">
                <h4 class="quality-card__title">{{ item.title }}</h4>
                <span class="quality-card__meta">{{ item.platform }}</span>
              </div>
            </article>
          </div>
        </div>
      </div>

      <footer class="quality-carousel__foot">
        <p class="quality-carousel__auto">
          <span class="quality-carousel__auto-dot" aria-hidden="true"></span>
          {{ isReducedMotion ? CAROUSEL.staticNote : CAROUSEL.autoNote }}
        </p>
        <p class="quality-carousel__foot-meta">
          {{ CAROUSEL.totalLabel }} · {{ platformSummary }}
        </p>
      </footer>
    </div>
  </section>
</template>

<style scoped>
.quality-carousel {
  --quality-gap: clamp(0.65rem, 1.4vw, 1rem);
  position: relative;
  width: min(100%, 71rem);
  min-width: 0;
  margin-inline: auto;
  padding: clamp(1rem, 2.4vw, 1.55rem);
  border: 1px solid color-mix(in srgb, var(--gold) 26%, var(--line));
  border-radius: var(--radius-lg);
  background:
    radial-gradient(ellipse at 18% 0%, color-mix(in srgb, var(--gold) 10%, transparent), transparent 56%),
    linear-gradient(155deg, var(--paper-2), var(--paper) 46%, var(--bg-2));
  box-shadow: var(--shadow-2);
  isolation: isolate;
}

/* 上下片边：暗房接触印样片的齿孔 */
.quality-carousel::before,
.quality-carousel::after {
  content: "";
  position: absolute;
  right: clamp(1rem, 3vw, 2rem);
  left: clamp(1rem, 3vw, 2rem);
  z-index: 0;
  height: 0.3rem;
  background: repeating-linear-gradient(
    90deg,
    color-mix(in srgb, var(--bg) 88%, transparent) 0 0.5rem,
    transparent 0.5rem 1.1rem
  );
  opacity: 0.55;
  pointer-events: none;
}

.quality-carousel::before {
  top: 0.28rem;
}

.quality-carousel::after {
  bottom: 0.28rem;
}

.quality-carousel > * {
  position: relative;
  z-index: 1;
}

/* ============================================================
   标题 / 平台分组标识
   ============================================================ */

.quality-carousel__head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 0.75rem 1.25rem;
  padding-bottom: clamp(0.7rem, 1.6vw, 0.95rem);
  border-bottom: 1px solid color-mix(in srgb, var(--gold) 22%, var(--line));
}

.quality-carousel__heading {
  min-width: min(100%, 16rem);
  flex: 1 1 auto;
}

.quality-carousel__kicker {
  color: color-mix(in srgb, var(--gold) 86%, var(--ink));
  font-family: var(--font-mono);
  font-size: 0.625rem;
  letter-spacing: 0.2em;
  line-height: 1.5;
}

.quality-carousel__title {
  margin-top: 0.18rem;
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.1rem, 1rem + 0.45vw, 1.38rem);
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.quality-platforms {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.3rem 0.55rem;
  padding-bottom: 0.1rem;
  color: var(--ink-dim);
  font-family: var(--font-serif);
  font-size: clamp(0.8rem, 0.76rem + 0.16vw, 0.9rem);
  letter-spacing: 0.06em;
  line-height: 1.5;
}

.quality-platforms__item {
  display: inline-flex;
  align-items: baseline;
  gap: 0.4rem;
  color: var(--ink-dim);
  transition: color var(--duration-base) var(--ease-out);
}

.quality-platforms__marker {
  width: 0.34rem;
  height: 0.34rem;
  flex: 0 0 auto;
  align-self: center;
  background: color-mix(in srgb, var(--ink-dim) 52%, transparent);
  transform: rotate(45deg);
  transition:
    background-color var(--duration-base) var(--ease-out),
    box-shadow var(--duration-base) var(--ease-out);
}

.quality-platforms__item.is-current {
  color: var(--ink);
}

.quality-platforms__item.is-current .quality-platforms__marker {
  background: var(--gold);
  box-shadow: 0 0 0 3px var(--gold-soft);
}

.quality-platforms__count {
  color: color-mix(in srgb, var(--gold) 74%, var(--ink-dim));
  font-family: var(--font-mono);
  font-size: 0.6rem;
  letter-spacing: 0.06em;
}

.quality-platforms__sep {
  color: color-mix(in srgb, var(--ink-dim) 52%, transparent);
  font-family: var(--font-mono);
  font-size: 0.76rem;
}

.quality-carousel__bar {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.55rem 1rem;
  margin-top: clamp(0.65rem, 1.6vw, 0.95rem);
}

.quality-carousel__hint {
  color: var(--ink-dim);
  font-size: 0.7rem;
  letter-spacing: 0.02em;
  line-height: 1.7;
  text-align: right;
}

/* ============================================================
   自动轨道
   ============================================================ */

.quality-carousel__panel {
  position: relative;
  min-width: 0;
  margin-top: clamp(0.55rem, 1.4vw, 0.8rem);
}

.quality-carousel__viewport {
  position: relative;
  min-width: 0;
  padding: 0.65rem 0 0.85rem;
  overflow-x: hidden;
  overflow-y: hidden;
  border-radius: var(--radius-md);
  overscroll-behavior-x: contain;
}

.quality-carousel__track {
  position: relative;
  display: flex;
  width: 100%;
  min-width: 0;
}

.quality-carousel__page {
  display: grid;
  min-width: 0;
  flex: 0 0 100%;
  grid-template-columns: repeat(var(--per-view, 1), minmax(0, 1fr));
  align-items: start;
  gap: var(--quality-gap);
}

/* 减弱动效：16 部全部平铺展开，不依赖自动轮播也能看全 */
.quality-carousel.is-static .quality-carousel__viewport {
  overflow: visible;
  padding-bottom: 0.4rem;
}

.quality-carousel.is-static .quality-carousel__track {
  display: grid;
  grid-template-columns: repeat(var(--per-view, 1), minmax(0, 1fr));
  gap: var(--quality-gap);
}

.quality-carousel.is-static .quality-carousel__page {
  display: contents;
}

/* ============================================================
   案例卡
   ============================================================ */

.quality-card {
  position: relative;
  display: flex;
  min-width: 0;
  flex-direction: column;
  padding: clamp(0.32rem, 0.8vw, 0.48rem) clamp(0.32rem, 0.8vw, 0.48rem) 0;
  border: 1px solid color-mix(in srgb, var(--line-strong) 54%, transparent);
  border-radius: var(--radius-md);
  background:
    radial-gradient(ellipse at 30% 0%, color-mix(in srgb, var(--gold) 6%, transparent), transparent 55%),
    linear-gradient(180deg, color-mix(in srgb, var(--paper) 92%, #fff 4%), var(--paper-2));
  box-shadow: var(--shadow-1);
  cursor: pointer;
  outline: none;
  scroll-margin-top: 1rem;
  transition:
    transform var(--duration-base) var(--ease-out),
    border-color var(--duration-base) var(--ease-out),
    box-shadow var(--duration-base) var(--ease-out);
}

.quality-card:hover,
.quality-card.is-open {
  z-index: 2;
  border-color: color-mix(in srgb, var(--gold) 58%, var(--line));
  box-shadow: var(--shadow-2);
  transform: translateY(-4px);
}

.quality-card:focus-visible {
  z-index: 3;
  outline: 2px solid var(--focus-ring);
  outline-offset: 3px;
}

.quality-card__poster {
  position: relative;
  aspect-ratio: 3 / 4;
  overflow: hidden;
  border-radius: calc(var(--radius-md) - 6px);
  background:
    radial-gradient(ellipse at 50% 22%, color-mix(in srgb, var(--gold) 10%, transparent), transparent 62%),
    var(--bg);
  isolation: isolate;
}

.quality-card__image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: saturate(0.94) contrast(1.02);
  transform-origin: 50% 42%;
  transition:
    transform 0.7s var(--ease-out),
    filter 0.45s var(--ease-out);
}

.quality-card:hover .quality-card__image,
.quality-card.is-open .quality-card__image {
  filter: saturate(1.02) contrast(1.03);
  transform: scale(1.035);
}

/* 旧胶片扫描线 */
.quality-card__poster::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 1;
  background: repeating-linear-gradient(
    0deg,
    rgba(8, 6, 4, 0.16) 0 1px,
    transparent 1px 3px
  );
  opacity: 0.42;
  pointer-events: none;
  mix-blend-mode: soft-light;
}

.quality-card__no,
.quality-card__platform {
  position: absolute;
  top: 0.55rem;
  z-index: 2;
  padding: 0.16rem 0.44rem;
  border: 1px solid rgba(232, 182, 76, 0.34);
  border-radius: var(--radius-tag);
  background: color-mix(in srgb, #0b0805 74%, transparent);
  color: #f0dfbd;
  font-family: var(--font-mono);
  font-size: 0.56rem;
  letter-spacing: 0.1em;
  line-height: 1.5;
  backdrop-filter: blur(2px);
}

.quality-card__no {
  left: 0.55rem;
  color: #e8b64c;
}

.quality-card__platform {
  right: 0.55rem;
  letter-spacing: 0.05em;
}

.quality-card__cue {
  position: absolute;
  right: 0.55rem;
  bottom: 0.55rem;
  z-index: 2;
  padding: 0.16rem 0.48rem;
  border: 1px solid rgba(232, 182, 76, 0.42);
  border-radius: var(--radius-pill);
  background: rgba(11, 8, 5, 0.68);
  color: #e8b64c;
  font-family: var(--font-mono);
  font-size: 0.56rem;
  letter-spacing: 0.12em;
  line-height: 1.5;
  transition: opacity var(--duration-fast) var(--ease-out);
}

.quality-card.is-open .quality-card__cue {
  opacity: 0;
}

/* 完整简介浮层：悬停 / focus / 点按才出现 */
.quality-card__synopsis {
  position: absolute;
  inset: 0;
  z-index: 3;
  display: flex;
  flex-direction: column;
  gap: 0.42rem;
  padding: clamp(0.8rem, 2vw, 1.08rem);
  overflow-y: auto;
  overscroll-behavior: contain;
  color: #efe3cb;
  background:
    radial-gradient(ellipse at 22% 0%, rgba(232, 182, 76, 0.15), transparent 56%),
    linear-gradient(180deg, rgba(10, 8, 5, 0.9), rgba(9, 7, 4, 0.975));
  opacity: 0;
  visibility: hidden;
  transform: translateY(8px);
  transition:
    opacity 0.3s var(--ease-out),
    transform 0.36s var(--ease-out),
    visibility 0.3s;
  scrollbar-width: thin;
  scrollbar-color: rgba(232, 182, 76, 0.5) transparent;
}

.quality-card__synopsis::-webkit-scrollbar {
  width: 4px;
}

.quality-card__synopsis::-webkit-scrollbar-thumb {
  border-radius: var(--radius-pill);
  background: rgba(232, 182, 76, 0.45);
}

.quality-card.is-open .quality-card__synopsis {
  opacity: 1;
  visibility: visible;
  transform: none;
}

.quality-card__synopsis-kicker {
  color: #e8b64c;
  font-family: var(--font-mono);
  font-size: 0.58rem;
  letter-spacing: 0.16em;
  line-height: 1.5;
}

.quality-card__synopsis-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.quality-card__synopsis-close {
  display: grid;
  width: 1.15rem;
  height: 1.15rem;
  flex: 0 0 auto;
  place-items: center;
  border: 1px solid rgba(232, 182, 76, 0.36);
  border-radius: 50%;
  color: rgba(232, 182, 76, 0.85);
  font-family: var(--font-sans);
  font-size: 0.82rem;
  line-height: 1;
}

.quality-card__synopsis-title {
  padding-bottom: 0.35rem;
  border-bottom: 1px solid rgba(232, 182, 76, 0.3);
  color: #f6ead0;
  font-family: var(--font-serif);
  font-size: clamp(0.9rem, 0.86rem + 0.2vw, 1.02rem);
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.quality-card__synopsis-text {
  color: #e4d5b8;
  font-size: clamp(0.7rem, 0.67rem + 0.14vw, 0.79rem);
  letter-spacing: 0.01em;
  line-height: 1.82;
  overflow-wrap: anywhere;
  text-align: justify;
  text-justify: inter-ideograph;
}

.quality-card__synopsis-hint {
  margin-top: auto;
  padding-top: 0.3rem;
  color: rgba(232, 182, 76, 0.68);
  font-family: var(--font-mono);
  font-size: 0.55rem;
  letter-spacing: 0.1em;
  line-height: 1.5;
}

.quality-card__caption {
  display: flex;
  min-height: 3.65rem;
  flex-direction: column;
  gap: 0.16rem;
  padding: 0.55rem 0.18rem 0.62rem;
}

.quality-card__title {
  display: -webkit-box;
  overflow: hidden;
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(0.84rem, 0.8rem + 0.16vw, 0.96rem);
  font-weight: 600;
  letter-spacing: 0.01em;
  line-height: 1.45;
  overflow-wrap: anywhere;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.quality-card__meta {
  color: color-mix(in srgb, var(--gold) 82%, var(--ink-dim));
  font-family: var(--font-mono);
  font-size: 0.6rem;
  letter-spacing: 0.12em;
  line-height: 1.5;
}

/* ============================================================
   自动播放状态
   ============================================================ */

.quality-carousel__foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.4rem 0.9rem;
  margin-top: 0.15rem;
  padding-top: 0.55rem;
  border-top: 1px dashed color-mix(in srgb, var(--gold) 18%, var(--line));
}

.quality-carousel__auto {
  display: inline-flex;
  align-items: center;
  gap: 0.42rem;
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: 0.62rem;
  letter-spacing: 0.08em;
  line-height: 1.6;
}

.quality-carousel__auto-dot {
  width: 0.38rem;
  height: 0.38rem;
  flex: 0 0 auto;
  border-radius: 50%;
  background: var(--gold);
  box-shadow: 0 0 0 3px var(--gold-soft);
}

.quality-carousel.is-static .quality-carousel__auto-dot {
  background: color-mix(in srgb, var(--ink-dim) 72%, transparent);
  box-shadow: none;
}

.quality-carousel__foot-meta {
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: 0.6rem;
  letter-spacing: 0.12em;
  line-height: 1.5;
}

/* ============================================================
   响应式
   ============================================================ */

@media (max-width: 900px) {
  .quality-carousel__bar {
    justify-content: flex-start;
  }

  .quality-carousel__hint {
    max-width: 38rem;
    text-align: left;
  }
}

@media (max-width: 640px) {
  .quality-carousel {
    padding: 0.8rem 0.72rem 0.85rem;
    border-radius: var(--radius-card);
  }

  .quality-carousel__head {
    align-items: flex-start;
  }

  .quality-platforms {
    width: 100%;
    font-size: 0.82rem;
  }

  .quality-carousel__bar {
    margin-top: 0.55rem;
  }

  .quality-carousel__hint {
    font-size: 0.66rem;
    line-height: 1.65;
  }

  .quality-carousel__viewport {
    padding-top: 0.6rem;
    padding-bottom: 0.7rem;
  }

  .quality-card__caption {
    min-height: 3.4rem;
    padding-top: 0.5rem;
    padding-bottom: 0.56rem;
  }

  .quality-carousel__foot {
    align-items: flex-start;
    flex-direction: column;
    gap: 0.22rem;
  }

  .quality-carousel__auto,
  .quality-carousel__foot-meta {
    font-size: 0.57rem;
    line-height: 1.65;
  }
}

@media (max-width: 390px) {
  .quality-card__no,
  .quality-card__platform {
    font-size: 0.52rem;
  }

  .quality-carousel__foot-meta {
    font-size: 0.53rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .quality-card,
  .quality-card__image,
  .quality-card__synopsis,
  .quality-platforms__item,
  .quality-platforms__marker {
    transition: none;
  }

  .quality-card:hover,
  .quality-card.is-open {
    transform: none;
  }

  .quality-card:hover .quality-card__image,
  .quality-card.is-open .quality-card__image {
    transform: none;
  }
}

html[data-motion="reduced"] .quality-card,
html[data-motion="reduced"] .quality-card__image,
html[data-motion="reduced"] .quality-card__synopsis,
html[data-motion="reduced"] .quality-platforms__item,
html[data-motion="reduced"] .quality-platforms__marker,
html[data-motion="static"] .quality-card,
html[data-motion="static"] .quality-card__image,
html[data-motion="static"] .quality-card__synopsis,
html[data-motion="static"] .quality-platforms__item,
html[data-motion="static"] .quality-platforms__marker {
  transition: none;
}

html[data-motion="reduced"] .quality-card:hover,
html[data-motion="reduced"] .quality-card.is-open,
html[data-motion="static"] .quality-card:hover,
html[data-motion="static"] .quality-card.is-open {
  transform: none;
}

html[data-motion="reduced"] .quality-card:hover .quality-card__image,
html[data-motion="reduced"] .quality-card.is-open .quality-card__image,
html[data-motion="static"] .quality-card:hover .quality-card__image,
html[data-motion="static"] .quality-card.is-open .quality-card__image {
  transform: none;
}
</style>
