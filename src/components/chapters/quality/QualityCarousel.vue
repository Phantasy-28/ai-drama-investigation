<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { QUALITY_PLATFORMS } from '@/data/chapters/qualityCases.js'
import { CAROUSEL } from '@/data/chapters/quality.js'
import { useReducedMotion } from '@/composables/useReducedMotion.js'

/**
 * 05 高质量内容 · 爆款案例轮播
 *
 * - 平台 tabs（红果短剧 / 抖音）各自收录 8 部，16 部全部可达；
 * - 桌面 3 / 平板 2 / 移动 1 张视口宽，横向 scroll-snap 分页；
 * - 悬停、键盘 focus 或移动端点按，卡片浮层显示完整简介；
 * - 上一组 / 下一组、页码与圆点、左右方向键均可翻页。
 *
 * 简介只在浮层中显示，不在页面正文铺开；案例标题与简介不改写。
 */

const { isReducedMotion } = useReducedMotion()

const tabs = QUALITY_PLATFORMS
const activeTabId = ref(tabs[0]?.id || '')
const activeTab = computed(
  () => tabs.find((tab) => tab.id === activeTabId.value) || tabs[0] || null,
)
const cases = computed(() => activeTab.value?.cases || [])

const perView = ref(1)
const page = ref(0)
const pages = computed(() => {
  const size = Math.max(1, perView.value)
  const list = cases.value
  if (!list.length) return [[]]
  const grouped = []
  for (let index = 0; index < list.length; index += size) {
    grouped.push(list.slice(index, index + size))
  }
  return grouped
})
const pageCount = computed(() => pages.value.length)
const pageNumber = computed(() => Math.min(page.value + 1, pageCount.value))

const rootRef = ref(null)
const viewportRef = ref(null)

const hoveredId = ref('')
const focusedId = ref('')
const pinnedId = ref('')
const canHover = ref(true)

const panelId = 'quality-carousel-panel'
const tabDomId = (id) => `quality-tab-${id}`
const cardPanelId = (item) => `quality-case-${activeTabId.value}-${item.index}`

const tabEls = []
let mqWide = null
let mqMid = null
let resizeObserver = null
let scrollFrame = 0
let resizeFrame = 0
let lastWidth = 0
let onWideChange = null
let onMidChange = null

function pad2(value) {
  return String(value).padStart(2, '0')
}

function setTabEl(el, index) {
  tabEls[index] = el
}

function scrollToPage(index, behavior = '') {
  const viewport = viewportRef.value
  if (!viewport) return
  const left = index * viewport.clientWidth
  const mode = behavior || (isReducedMotion.value ? 'auto' : 'smooth')
  try {
    viewport.scrollTo({ left, behavior: mode })
  } catch (error) {
    viewport.scrollLeft = left
  }
}

function focusCardAt(index) {
  const cards = viewportRef.value?.querySelectorAll('[data-quality-card]')
  if (!cards?.length) return
  const target = cards[Math.max(0, Math.min(index, cards.length - 1))]
  if (target && typeof target.focus === 'function') {
    target.focus({ preventScroll: true })
  }
}

function closeOverlay() {
  hoveredId.value = ''
  focusedId.value = ''
  pinnedId.value = ''
}

function goToPage(index, options = {}) {
  const total = pageCount.value
  if (!total) return
  let next = index
  if (next < 0) next = total - 1
  if (next >= total) next = 0
  page.value = next
  closeOverlay()
  scrollToPage(next)
  if (options.focusCard) {
    nextTick(() => focusCardAt(next * perView.value))
  }
}

function handleScroll() {
  if (scrollFrame) return
  scrollFrame = requestAnimationFrame(() => {
    scrollFrame = 0
    const viewport = viewportRef.value
    if (!viewport || !viewport.clientWidth) return
    const next = Math.max(
      0,
      Math.min(
        Math.round(viewport.scrollLeft / viewport.clientWidth),
        pageCount.value - 1,
      ),
    )
    if (next !== page.value) {
      page.value = next
      const active = document.activeElement
      const focusInCard = Boolean(
        active &&
          rootRef.value?.contains(active) &&
          active.closest?.('[data-quality-card]'),
      )
      if (!focusInCard) closeOverlay()
    }
  })
}

function isOpen(item) {
  if (hoveredId.value) return hoveredId.value === item.index
  if (focusedId.value) return focusedId.value === item.index
  if (pinnedId.value) return pinnedId.value === item.index
  return false
}

function handleCardEnter(item) {
  if (!canHover.value) return
  hoveredId.value = item.index
}

function handleCardLeave(item) {
  if (!canHover.value) return
  if (hoveredId.value === item.index) hoveredId.value = ''
}

function handleCardFocusIn(item) {
  hoveredId.value = ''
  focusedId.value = item.index
}

function handleCardFocusOut(item, event) {
  if (event.relatedTarget && event.currentTarget?.contains(event.relatedTarget)) return
  if (focusedId.value === item.index) focusedId.value = ''
  if (pinnedId.value === item.index) pinnedId.value = ''
}

function toggleCard(item) {
  const closing = pinnedId.value === item.index
  hoveredId.value = ''
  focusedId.value = ''
  pinnedId.value = closing ? '' : item.index
}

function handleCardKeydown(event, item) {
  if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
    event.preventDefault()
    toggleCard(item)
    return
  }
  if (event.key === 'Escape') {
    closeOverlay()
  }
}

function handleKeydown(event) {
  if (event.key === 'Escape') {
    closeOverlay()
    return
  }
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  if (event.target?.closest?.('[role="tab"]')) return

  event.preventDefault()
  const direction = event.key === 'ArrowRight' ? 1 : -1
  const fromCard = Boolean(event.target?.closest?.('[data-quality-card]'))
  const fromViewport = event.target === viewportRef.value
  goToPage(page.value + direction, { focusCard: fromCard || fromViewport })
}

function selectTab(id) {
  if (!id || id === activeTabId.value) return
  activeTabId.value = id
  page.value = 0
  closeOverlay()
  nextTick(() => scrollToPage(0, 'auto'))
}

function handleTabKeydown(event, index) {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
  event.preventDefault()

  let next = index
  if (event.key === 'ArrowLeft') next = index === 0 ? tabs.length - 1 : index - 1
  if (event.key === 'ArrowRight') next = index === tabs.length - 1 ? 0 : index + 1
  if (event.key === 'Home') next = 0
  if (event.key === 'End') next = tabs.length - 1

  const tab = tabs[next]
  if (!tab) return
  selectTab(tab.id)
  nextTick(() => tabEls[next]?.focus())
}

function syncPerView() {
  const next = mqWide?.matches ? 3 : mqMid?.matches ? 2 : 1
  if (!next || next === perView.value) return

  const oldPerView = perView.value
  const anchorIndex = page.value * oldPerView
  perView.value = next

  nextTick(() => {
    const target = Math.max(
      0,
      Math.min(Math.floor(anchorIndex / next), pageCount.value - 1),
    )
    page.value = target
    scrollToPage(target, 'auto')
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

  if (resizeFrame) cancelAnimationFrame(resizeFrame)
  resizeFrame = requestAnimationFrame(() => {
    resizeFrame = 0
    const viewport = viewportRef.value
    if (!viewport) return
    viewport.scrollTo({ left: page.value * viewport.clientWidth, behavior: 'auto' })
  })
}

function handleDocumentPointerDown(event) {
  if (!rootRef.value) return
  if (rootRef.value.contains(event.target)) return
  closeOverlay()
}

function handleRootPointerDown(event) {
  if (event.target?.closest?.('[data-quality-card]')) return
  closeOverlay()
}

onMounted(() => {
  mqWide = window.matchMedia('(min-width: 1280px)')
  mqMid = window.matchMedia('(min-width: 700px)')
  canHover.value = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  syncPerView()

  onWideChange = () => syncPerView()
  onMidChange = () => syncPerView()

  if (typeof mqWide.addEventListener === 'function') {
    mqWide.addEventListener('change', onWideChange)
    mqMid.addEventListener('change', onMidChange)
  } else {
    mqWide.addListener(onWideChange)
    mqMid.addListener(onMidChange)
  }

  if (typeof ResizeObserver === 'function' && viewportRef.value) {
    resizeObserver = new ResizeObserver(handleResize)
    resizeObserver.observe(viewportRef.value)
  }

  document.addEventListener('pointerdown', handleDocumentPointerDown)
})

onBeforeUnmount(() => {
  if (typeof mqWide?.removeEventListener === 'function') {
    mqWide.removeEventListener('change', onWideChange)
    mqMid.removeEventListener('change', onMidChange)
  } else {
    mqWide?.removeListener?.(onWideChange)
    mqMid?.removeListener?.(onMidChange)
  }
  onWideChange = null
  onMidChange = null

  document.removeEventListener('pointerdown', handleDocumentPointerDown)

  resizeObserver?.disconnect()
  resizeObserver = null

  if (scrollFrame) {
    cancelAnimationFrame(scrollFrame)
    scrollFrame = 0
  }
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
    aria-labelledby="quality-cases-title"
    @pointerdown="handleRootPointerDown"
    @keydown="handleKeydown"
  >
    <header class="quality-carousel__head">
      <div class="quality-carousel__heading">
        <p class="quality-carousel__kicker">{{ CAROUSEL.kicker }}</p>
        <h3 id="quality-cases-title" class="quality-carousel__title">{{ CAROUSEL.title }}</h3>
      </div>

      <div class="quality-carousel__controls">
        <span class="quality-carousel__count" aria-hidden="true">
          <b>{{ pad2(pageNumber) }}</b>
          <span class="quality-carousel__count-sep">/</span>
          {{ pad2(pageCount) }}
        </span>
        <button
          type="button"
          class="quality-carousel__arrow"
          :aria-label="CAROUSEL.prev"
          @click="goToPage(page - 1)"
        >
          <span aria-hidden="true">←</span>
        </button>
        <button
          type="button"
          class="quality-carousel__arrow"
          :aria-label="CAROUSEL.next"
          @click="goToPage(page + 1)"
        >
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </header>

    <div class="quality-carousel__bar">
      <div class="quality-tabs" role="tablist" :aria-label="CAROUSEL.tablistLabel">
        <button
          v-for="(tab, index) in tabs"
          :id="tabDomId(tab.id)"
          :key="tab.id"
          :ref="(el) => setTabEl(el, index)"
          type="button"
          class="quality-tabs__tab"
          role="tab"
          :aria-selected="activeTabId === tab.id ? 'true' : 'false'"
          :aria-controls="panelId"
          :tabindex="activeTabId === tab.id ? 0 : -1"
          @click="selectTab(tab.id)"
          @keydown.stop="handleTabKeydown($event, index)"
        >
          <span class="quality-tabs__label">{{ tab.label }}</span>
          <span class="quality-tabs__count" aria-hidden="true">{{ pad2(tab.cases.length) }}</span>
        </button>
      </div>

      <p class="quality-carousel__hint">{{ CAROUSEL.hint }}</p>
    </div>

    <div
      :id="panelId"
      class="quality-carousel__panel"
      role="tabpanel"
      :aria-labelledby="tabDomId(activeTabId)"
    >
      <div
        ref="viewportRef"
        class="quality-carousel__viewport"
        tabindex="0"
        :aria-label="`${activeTab?.label || ''}案例轮播，使用左右方向键切换`"
        @scroll.passive="handleScroll"
      >
        <div class="quality-carousel__track" :style="{ '--per-view': perView }">
          <div
            v-for="(group, pageIndex) in pages"
            :key="`${activeTabId}-${pageIndex}`"
            class="quality-carousel__page"
            role="group"
            aria-roledescription="幻灯片"
            :aria-label="`第 ${pageIndex + 1} 页，共 ${pages.length} 页`"
          >
            <article
              v-for="item in group"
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
              @click="toggleCard(item)"
              @keydown="handleCardKeydown($event, item)"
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

                <div :id="cardPanelId(item)" class="quality-card__synopsis" role="group" aria-label="完整剧情简介">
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

      <div class="quality-carousel__foot">
        <div class="quality-dots" role="group" :aria-label="CAROUSEL.pageLabel">
          <button
            v-for="n in pageCount"
            :key="n"
            type="button"
            class="quality-dot"
            :class="{ 'is-active': page === n - 1 }"
            :aria-label="`第 ${n} 页`"
            :aria-current="page === n - 1 ? 'true' : undefined"
            @click="goToPage(n - 1)"
          >
            <span aria-hidden="true"></span>
          </button>
        </div>

        <p class="quality-carousel__foot-meta" aria-hidden="true">
          {{ activeTab?.label }} · {{ pad2(cases.length) }} 部
        </p>
      </div>

      <p class="sr-only" aria-live="polite">
        {{ activeTab?.label }}：第 {{ pageNumber }} 页，共 {{ pageCount }} 页，共 {{ cases.length }} 部案例
      </p>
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
   标题 / 翻页控制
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

.quality-carousel__controls {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 0.42rem;
}

.quality-carousel__count {
  min-width: 4.1rem;
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.1em;
  line-height: 1;
  text-align: right;
  white-space: nowrap;
}

.quality-carousel__count b {
  color: var(--gold);
  font-size: 1.08rem;
  font-weight: 700;
}

.quality-carousel__count-sep {
  padding-inline: 0.16rem;
  opacity: 0.55;
}

.quality-carousel__arrow {
  display: grid;
  width: 2.35rem;
  height: 2.35rem;
  place-items: center;
  padding: 0;
  border: 1px solid color-mix(in srgb, var(--gold) 34%, var(--line));
  border-radius: 50%;
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--paper) 88%, transparent), var(--paper-2));
  color: color-mix(in srgb, var(--gold) 84%, var(--ink));
  font-family: var(--font-mono);
  font-size: 0.98rem;
  line-height: 1;
  cursor: pointer;
  transition:
    transform var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out),
    color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out);
}

.quality-carousel__arrow:hover {
  border-color: var(--gold);
  color: var(--gold);
  transform: translateY(-1px);
}

.quality-carousel__arrow:active {
  transform: translateY(0);
}

.quality-carousel__arrow:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 3px;
}

/* ============================================================
   平台 tabs / 提示
   ============================================================ */

.quality-carousel__bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.55rem 1rem;
  margin-top: clamp(0.75rem, 1.8vw, 1.05rem);
}

.quality-tabs {
  display: inline-flex;
  flex: 0 1 auto;
  padding: 0.22rem;
  border: 1px solid color-mix(in srgb, var(--line-strong) 68%, transparent);
  border-radius: var(--radius-pill);
  background: color-mix(in srgb, var(--bg) 52%, transparent);
  box-shadow: inset 0 1px 2px color-mix(in srgb, var(--shadow-color) 38%, transparent);
}

.quality-tabs__tab {
  display: inline-flex;
  align-items: baseline;
  gap: 0.42rem;
  padding: 0.38rem 0.9rem;
  border: 0;
  border-radius: var(--radius-pill);
  background: transparent;
  color: var(--ink-dim);
  font-family: var(--font-serif);
  font-size: 0.88rem;
  letter-spacing: 0.05em;
  line-height: 1.4;
  cursor: pointer;
  transition:
    color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out),
    box-shadow var(--duration-fast) var(--ease-out);
}

.quality-tabs__tab:hover {
  color: var(--ink);
}

.quality-tabs__tab[aria-selected="true"] {
  background:
    radial-gradient(ellipse at 50% 0%, var(--gold-soft), transparent 70%),
    var(--paper);
  color: var(--ink);
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--gold) 46%, transparent),
    0 2px 7px -5px var(--shadow-color);
}

.quality-tabs__tab:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

.quality-tabs__count {
  color: var(--gold);
  font-family: var(--font-mono);
  font-size: 0.6rem;
  letter-spacing: 0.08em;
  opacity: 0.78;
}

.quality-carousel__hint {
  flex: 0 1 auto;
  color: var(--ink-dim);
  font-size: 0.7rem;
  letter-spacing: 0.02em;
  line-height: 1.7;
  text-align: right;
}

/* ============================================================
   横向 scroll-snap 视口
   ============================================================ */

.quality-carousel__panel {
  position: relative;
  min-width: 0;
  margin-top: clamp(0.75rem, 1.8vw, 1rem);
}

.quality-carousel__viewport {
  position: relative;
  min-width: 0;
  padding: 0.65rem 0 0.85rem;
  overflow-x: auto;
  overflow-y: hidden;
  border-radius: var(--radius-md);
  scrollbar-width: none;
  scroll-snap-type: x mandatory;
  overscroll-behavior-x: contain;
  -webkit-overflow-scrolling: touch;
}

.quality-carousel__viewport::-webkit-scrollbar {
  display: none;
}

.quality-carousel__viewport:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 4px;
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
  scroll-snap-align: start;
  scroll-snap-stop: always;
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
   圆点 / 页脚
   ============================================================ */

.quality-carousel__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-top: 0.15rem;
}

.quality-dots {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.02rem;
}

.quality-dot {
  display: grid;
  width: 1.5rem;
  height: 1.5rem;
  place-items: center;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  cursor: pointer;
}

.quality-dot span {
  display: block;
  width: 0.4rem;
  height: 0.4rem;
  border-radius: 50%;
  background: color-mix(in srgb, var(--ink-dim) 42%, transparent);
  transition:
    width var(--duration-base) var(--ease-out),
    background-color var(--duration-base) var(--ease-out),
    box-shadow var(--duration-base) var(--ease-out);
}

.quality-dot:hover span {
  background: color-mix(in srgb, var(--gold) 68%, var(--ink-dim));
}

.quality-dot.is-active span {
  width: 1.05rem;
  border-radius: var(--radius-pill);
  background: var(--gold);
  box-shadow: 0 0 0 3px var(--gold-soft);
}

.quality-dot:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 1px;
}

.quality-carousel__foot-meta {
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: 0.6rem;
  letter-spacing: 0.12em;
  line-height: 1.5;
  white-space: nowrap;
}

/* ============================================================
   响应式
   ============================================================ */

@media (max-width: 900px) {
  .quality-carousel__hint {
    max-width: 34rem;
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

  .quality-carousel__controls {
    width: 100%;
    justify-content: flex-end;
  }

  .quality-carousel__count {
    margin-right: auto;
    text-align: left;
  }

  .quality-carousel__bar {
    align-items: flex-start;
  }

  .quality-tabs {
    width: 100%;
  }

  .quality-tabs__tab {
    flex: 1 1 0;
    justify-content: center;
    padding-inline: 0.6rem;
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
  }

  .quality-dots {
    max-width: 70%;
  }
}

@media (max-width: 390px) {
  .quality-card__no,
  .quality-card__platform {
    font-size: 0.52rem;
  }

  .quality-carousel__foot-meta {
    display: none;
  }

  .quality-dots {
    max-width: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .quality-card,
  .quality-card__image,
  .quality-card__synopsis,
  .quality-dot span {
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
html[data-motion="reduced"] .quality-dot span,
html[data-motion="static"] .quality-card,
html[data-motion="static"] .quality-card__image,
html[data-motion="static"] .quality-card__synopsis,
html[data-motion="static"] .quality-dot span {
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
