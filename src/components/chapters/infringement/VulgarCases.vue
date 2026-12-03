<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { UI } from '@/data/chapters/vulgar.js'
import { VULGAR_CASES } from '@/data/chapters/vulgarCases.js'
import { isReducedMotion } from '@/composables/useReducedMotion.js'

/**
 * 02 低俗化内容 · 八类样本调阅台
 * ------------------------------------------------------------
 * 八张卡片构成 tablist，右侧（移动端为下方）展示对应剧集证据。
 * - 点击 / 方向键 / Home / End 切换，roving tabindex + tabpanel 语义；
 * - 图片按原始比例 contain，不裁剪；统一放进固定高度的暗房资料框；
 * - 切换时类别、编号、剧名与完整说明一起刷新，并提供 aria-live 播报；
 * - 移动端改为单列，卡片压成 2×4 阵列，选中后只在详情不可见时轻推视口。
 */

const cases = VULGAR_CASES
const total = computed(() => String(cases.length).padStart(2, '0'))
const activeIndex = ref(0)
const active = computed(() => cases[activeIndex.value])

const hintId = 'vulgar-cases-hint'
const panelId = 'vulgar-cases-panel'
const tabId = (index) => `vulgar-cases-tab-${index}`

const panelRef = ref(null)
const tabEls = []
let revealFrame = 0
let warmTimer = 0

function setTabRef(el, index) {
  if (el) tabEls[index] = el
}

const liveMessage = computed(
  () => `${UI.statusPrefix} ${active.value.no} · ${active.value.category} · ${active.value.title}`,
)

function focusTab(index) {
  nextTick(() => {
    tabEls[index]?.focus({ preventScroll: true })
  })
}

/**
 * 手机上详情在卡片阵列下方：只有详情完全不在视野里时才滚动，
 * 避免每次点选都把页面拽走；系统减弱动效时使用瞬时滚动。
 */
function revealPanel() {
  if (typeof window === 'undefined') return
  if (!window.matchMedia('(max-width: 900px)').matches) return

  if (revealFrame) cancelAnimationFrame(revealFrame)
  revealFrame = requestAnimationFrame(() => {
    revealFrame = 0
    const panel = panelRef.value
    if (!panel) return

    const rect = panel.getBoundingClientRect()
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight
    const visible = rect.top < viewportHeight - 88 && rect.bottom > 88
    if (visible) return

    panel.scrollIntoView({
      behavior: isReducedMotion.value ? 'auto' : 'smooth',
      block: 'nearest',
    })
  })
}

function select(index, options = {}) {
  const length = cases.length
  const nextIndex = ((index % length) + length) % length
  const changed = nextIndex !== activeIndex.value
  activeIndex.value = nextIndex

  if (options.focus) focusTab(nextIndex)
  if (changed) revealPanel()
}

function handleNavKey(event, index) {
  if (event.altKey || event.ctrlKey || event.metaKey) return

  let target = null
  switch (event.key) {
    case 'ArrowRight':
    case 'ArrowDown':
      target = index + 1
      break
    case 'ArrowLeft':
    case 'ArrowUp':
      target = index - 1
      break
    case 'Home':
      target = 0
      break
    case 'End':
      target = cases.length - 1
      break
    default:
      return
  }

  event.preventDefault()
  select(target, { focus: true })
}

function onTabKeydown(event, index) {
  handleNavKey(event, index)
}

function onPanelKeydown(event) {
  if (event.target instanceof HTMLElement && event.target.closest('a')) return
  handleNavKey(event, activeIndex.value)
}

onMounted(() => {
  // 互动图有 8 张，空闲时预热其余图片，切换时不至于空白。
  warmTimer = window.setTimeout(() => {
    cases.forEach((item, index) => {
      if (index === activeIndex.value) return
      const image = new Image()
      image.decoding = 'async'
      image.src = item.image
    })
  }, 420)
})

onBeforeUnmount(() => {
  if (revealFrame) cancelAnimationFrame(revealFrame)
  if (warmTimer) window.clearTimeout(warmTimer)
})
</script>

<template>
  <section class="vulgar-cases" aria-labelledby="vulgar-cases-title">
    <header class="vulgar-cases__head">
      <div class="vulgar-cases__heading">
        <p class="vulgar-cases__kicker">{{ UI.kicker }}</p>
        <h3 id="vulgar-cases-title" class="vulgar-cases__title">{{ UI.title }}</h3>
      </div>

      <p class="vulgar-cases__count">
        <b>{{ total }}</b>
        <span>{{ UI.countLabel }}</span>
      </p>
    </header>

    <p :id="hintId" class="vulgar-cases__hint">{{ UI.hint }}</p>

    <div class="vulgar-cases__layout">
      <div
        class="vulgar-tabs"
        role="tablist"
        :aria-label="UI.listLabel"
        :aria-describedby="hintId"
      >
        <button
          v-for="(item, index) in cases"
          :id="tabId(index)"
          :key="item.no"
          :ref="(el) => setTabRef(el, index)"
          type="button"
          role="tab"
          class="vulgar-tab"
          :class="{ 'is-active': index === activeIndex }"
          :aria-selected="index === activeIndex ? 'true' : 'false'"
          :aria-controls="panelId"
          :tabindex="index === activeIndex ? 0 : -1"
          @click="select(index)"
          @keydown="onTabKeydown($event, index)"
        >
          <span class="vulgar-tab__no">{{ item.no }}</span>
          <span class="vulgar-tab__body">
            <span class="vulgar-tab__cat">{{ item.category }}</span>
            <span class="vulgar-tab__title">{{ item.title }}</span>
          </span>
          <span class="vulgar-tab__mark" aria-hidden="true"></span>
        </button>
      </div>

      <div
        :id="panelId"
        ref="panelRef"
        class="vulgar-detail"
        role="tabpanel"
        :aria-labelledby="tabId(activeIndex)"
        tabindex="0"
        @keydown="onPanelKeydown"
      >
        <div :key="`head-${active.no}`" class="vulgar-detail__head">
          <p class="vulgar-detail__case">
            <span>{{ UI.caseLabel }}</span>
            <b>{{ active.no }}</b>
          </p>
          <p class="vulgar-detail__cat">{{ active.category }}</p>
          <a
            class="vulgar-detail__zoom"
            :href="active.image"
            target="_blank"
            rel="noopener noreferrer"
          >
            {{ UI.zoom }}<span aria-hidden="true">↗</span>
          </a>
        </div>

        <div class="vulgar-detail__viewport">
          <span class="vulgar-detail__ghost" aria-hidden="true">{{ active.no }}</span>

          <Transition name="vulgar-swap" mode="out-in">
            <figure :key="active.no" class="vulgar-shot">
              <img
                :src="active.image"
                :alt="active.alt"
                :width="active.width"
                :height="active.height"
                loading="lazy"
                decoding="async"
              />
            </figure>
          </Transition>

          <span class="vulgar-detail__corner vulgar-detail__corner--tl" aria-hidden="true"></span>
          <span class="vulgar-detail__corner vulgar-detail__corner--tr" aria-hidden="true"></span>
          <span class="vulgar-detail__corner vulgar-detail__corner--bl" aria-hidden="true"></span>
          <span class="vulgar-detail__corner vulgar-detail__corner--br" aria-hidden="true"></span>
        </div>

        <div :key="`copy-${active.no}`" class="vulgar-detail__copy">
          <div class="vulgar-detail__meta">
            <span class="vulgar-detail__index">
              {{ active.no }}<i>/{{ total }}</i>
            </span>
            <span class="vulgar-detail__kind">{{ active.kind }}</span>
          </div>

          <p class="vulgar-detail__label">{{ UI.titleLabel }}</p>
          <h4 class="vulgar-detail__title">{{ active.title }}</h4>

          <p class="vulgar-detail__label vulgar-detail__label--desc">{{ UI.descLabel }}</p>
          <p class="vulgar-detail__desc">{{ active.desc }}</p>
        </div>
      </div>
    </div>

    <p class="sr-only" aria-live="polite" aria-atomic="true">{{ liveMessage }}</p>
  </section>
</template>

<style scoped>
.vulgar-cases {
  --vc-gap: clamp(0.55rem, 1.1vw, 0.85rem);
  position: relative;
  isolation: isolate;
  width: min(100%, 71rem);
  min-width: 0;
  margin-inline: auto;
  padding: clamp(0.85rem, 2.1vw, 1.45rem);
  border: 1px solid color-mix(in srgb, var(--gold) 30%, var(--line));
  border-radius: var(--radius-lg);
  background:
    radial-gradient(ellipse at 12% 0%, color-mix(in srgb, var(--gold) 9%, transparent), transparent 48%),
    linear-gradient(158deg, color-mix(in srgb, var(--paper-2) 94%, var(--gold) 6%), var(--paper) 52%, color-mix(in srgb, var(--bg-2) 86%, var(--paper)));
  box-shadow: var(--shadow-2);
}

.vulgar-cases::before {
  content: "";
  position: absolute;
  inset: 0.42rem;
  z-index: 0;
  border: 1px solid color-mix(in srgb, var(--gold) 11%, transparent);
  border-radius: calc(var(--radius-lg) - 0.3rem);
  pointer-events: none;
}

.vulgar-cases > * {
  position: relative;
  z-index: 1;
}

/* ============================================================
   标题 / 提示
   ============================================================ */

.vulgar-cases__head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 0.75rem 1.4rem;
  padding-bottom: 0.72rem;
  border-bottom: 1px solid var(--line);
}

.vulgar-cases__heading {
  min-width: 0;
}

.vulgar-cases__kicker {
  color: var(--gold);
  font-family: var(--font-mono);
  font-size: 0.64rem;
  letter-spacing: 0.18em;
  line-height: 1.5;
}

.vulgar-cases__title {
  margin-top: 0.26rem;
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.08rem, 1rem + 0.35vw, 1.32rem);
  font-weight: 600;
  letter-spacing: 0.01em;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.vulgar-cases__count {
  display: inline-flex;
  align-items: baseline;
  gap: 0.35rem;
  flex: 0 0 auto;
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: 0.6rem;
  letter-spacing: 0.1em;
  line-height: 1;
}

.vulgar-cases__count b {
  color: var(--gold);
  font-family: var(--font-serif);
  font-size: 1.55rem;
  font-weight: 600;
  line-height: 0.9;
}

.vulgar-cases__hint {
  margin-top: 0.55rem;
  color: color-mix(in srgb, var(--ink-dim) 90%, var(--gold));
  font-family: var(--font-mono);
  font-size: clamp(0.72rem, 0.68rem + 0.15vw, 0.82rem);
  letter-spacing: 0.03em;
  line-height: 1.7;
  overflow-wrap: anywhere;
}

/* ============================================================
   左：八类索引 / 右：证据详情
   ============================================================ */

.vulgar-cases__layout {
  display: grid;
  grid-template-columns: minmax(15.5rem, 19.5rem) minmax(0, 1fr);
  align-items: stretch;
  gap: var(--vc-gap);
  min-width: 0;
  margin-top: clamp(0.8rem, 1.6vw, 1.1rem);
}

.vulgar-tabs {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  min-width: 0;
}

.vulgar-tab {
  position: relative;
  display: grid;
  grid-template-columns: 1.55rem minmax(0, 1fr) 0.5rem;
  align-items: center;
  gap: 0.6rem;
  width: 100%;
  min-width: 0;
  min-height: 2.75rem;
  padding: 0.62rem 0.7rem 0.62rem 0.65rem;
  border: 1px solid color-mix(in srgb, var(--line) 82%, transparent);
  border-left: 2px solid color-mix(in srgb, var(--line-strong) 62%, transparent);
  border-radius: var(--radius-sm);
  background: color-mix(in srgb, var(--paper) 62%, transparent);
  color: var(--ink);
  text-align: left;
  cursor: pointer;
  transition:
    border-color 0.28s var(--ease-out),
    background-color 0.28s var(--ease-out),
    box-shadow 0.28s var(--ease-out),
    transform 0.28s var(--ease-out);
}

.vulgar-tab:hover {
  border-color: color-mix(in srgb, var(--gold) 36%, var(--line));
  border-left-color: color-mix(in srgb, var(--gold) 62%, var(--line));
  background: color-mix(in srgb, var(--paper-2) 88%, var(--gold) 5%);
}

.vulgar-tab:active {
  transform: scale(0.992);
}

.vulgar-tab.is-active {
  border-color: color-mix(in srgb, var(--gold) 50%, var(--line));
  border-left-color: var(--gold);
  background:
    linear-gradient(100deg, color-mix(in srgb, var(--gold) 15%, var(--paper)), color-mix(in srgb, var(--paper) 92%, var(--gold) 8%));
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--gold) 15%, transparent),
    0 10px 22px -20px rgba(0, 0, 0, 0.9);
}

.vulgar-tab.is-active::before {
  content: "";
  position: absolute;
  top: 0.52rem;
  bottom: 0.52rem;
  left: 3px;
  width: 2px;
  border-radius: var(--radius-pill);
  background: var(--alert);
  opacity: 0.85;
}

.vulgar-tab:focus-visible {
  z-index: 2;
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

.vulgar-tab__no {
  color: color-mix(in srgb, var(--gold) 76%, var(--ink));
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.08em;
  line-height: 1;
}

.vulgar-tab.is-active .vulgar-tab__no {
  color: var(--gold);
}

.vulgar-tab__body {
  display: flex;
  flex-direction: column;
  gap: 0.12rem;
  min-width: 0;
}

.vulgar-tab__cat {
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: 0.96rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 1.35;
  overflow-wrap: anywhere;
}

.vulgar-tab__title {
  overflow: hidden;
  color: var(--ink-dim);
  font-size: 0.68rem;
  line-height: 1.4;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.vulgar-tab.is-active .vulgar-tab__cat {
  color: color-mix(in srgb, var(--ink) 86%, var(--gold));
}

.vulgar-tab.is-active .vulgar-tab__title {
  color: color-mix(in srgb, var(--ink-dim) 76%, var(--gold));
}

.vulgar-tab__mark {
  width: 0.4rem;
  height: 0.4rem;
  border: 1px solid color-mix(in srgb, var(--gold) 46%, transparent);
  transform: rotate(45deg);
  transition:
    border-color 0.28s var(--ease-out),
    background-color 0.28s var(--ease-out),
    box-shadow 0.28s var(--ease-out);
}

.vulgar-tab.is-active .vulgar-tab__mark {
  border-color: var(--alert);
  background: var(--alert);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--alert) 15%, transparent);
}

/* ============================================================
   详情资料卡
   ============================================================ */

.vulgar-detail {
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--gold) 26%, var(--line));
  border-radius: var(--radius-md);
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--paper-2) 86%, var(--gold) 6%), var(--paper));
  box-shadow:
    inset 0 1px 0 rgba(255, 236, 196, 0.03),
    0 18px 40px -30px rgba(0, 0, 0, 0.9);
  scroll-margin-top: calc(var(--mobile-bar-height, 0px) + 1rem);
}

.vulgar-detail:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 3px;
}

.vulgar-detail__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem 0.7rem;
  padding: 0.6rem clamp(0.75rem, 1.8vw, 1rem);
  border-bottom: 1px dashed color-mix(in srgb, var(--line) 84%, transparent);
  background: color-mix(in srgb, var(--bg-2) 42%, transparent);
  animation: vulgar-copy-in 0.3s var(--ease-out) both;
}

.vulgar-detail__case {
  display: inline-flex;
  align-items: baseline;
  gap: 0.3rem;
  color: color-mix(in srgb, var(--gold) 62%, var(--ink-dim));
  font-family: var(--font-mono);
  font-size: 0.58rem;
  letter-spacing: 0.12em;
  line-height: 1.4;
}

.vulgar-detail__case b {
  color: var(--gold);
  font-size: 0.95rem;
  font-weight: 500;
  letter-spacing: 0.04em;
}

.vulgar-detail__cat {
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: 0.9rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 1.4;
}

.vulgar-detail__zoom {
  margin-left: auto;
  padding-bottom: 1px;
  border-bottom: 1px dashed color-mix(in srgb, var(--gold) 42%, transparent);
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: 0.6rem;
  letter-spacing: 0.06em;
  line-height: 1.4;
  text-decoration: none;
  white-space: nowrap;
  transition: color 0.25s var(--ease-out), border-color 0.25s var(--ease-out);
}

.vulgar-detail__zoom span {
  margin-left: 0.2rem;
  color: var(--gold);
}

.vulgar-detail__zoom:hover {
  border-bottom-color: var(--gold);
  color: var(--gold);
}

.vulgar-detail__zoom:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

/* 固定高度的暗房观察窗：八张图比例差异再大也不裁切、不挤压。 */
.vulgar-detail__viewport {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: clamp(18rem, 56vh, 38rem);
  padding: clamp(0.65rem, 1.5vw, 1rem);
  overflow: hidden;
  background:
    radial-gradient(ellipse at 50% 46%, color-mix(in srgb, var(--gold) 10%, transparent), transparent 62%),
    repeating-linear-gradient(0deg, transparent 0 3px, color-mix(in srgb, var(--ink) 2.2%, transparent) 3px 4px),
    #080705;
}

.vulgar-detail__viewport::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 2;
  background: radial-gradient(ellipse at center, transparent 44%, rgba(0, 0, 0, 0.44) 100%);
  pointer-events: none;
}

.vulgar-detail__viewport::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 3;
  background: repeating-linear-gradient(
    0deg,
    rgba(0, 0, 0, 0.14) 0 1px,
    transparent 1px 3px
  );
  opacity: 0.3;
  pointer-events: none;
}

.vulgar-detail__ghost {
  position: absolute;
  inset: 0;
  z-index: 0;
  display: grid;
  place-items: center;
  color: color-mix(in srgb, var(--gold) 7%, transparent);
  font-family: var(--font-serif);
  font-size: clamp(8rem, 18vw, 15rem);
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  letter-spacing: -0.06em;
  line-height: 1;
  pointer-events: none;
  user-select: none;
}

.vulgar-shot {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  min-width: 0;
  margin: 0;
}

.vulgar-shot img {
  display: block;
  width: auto;
  height: auto;
  max-width: 100%;
  max-height: 100%;
  border: 1px solid color-mix(in srgb, var(--gold) 22%, transparent);
  border-radius: 2px;
  background: #000;
  box-shadow: 0 22px 48px -26px rgba(0, 0, 0, 0.95);
  object-fit: contain;
  animation: vulgar-develop 0.58s var(--ease-out) both;
}

.vulgar-detail__corner {
  position: absolute;
  z-index: 4;
  width: 0.9rem;
  height: 0.9rem;
  border-color: color-mix(in srgb, var(--gold) 52%, transparent);
  border-style: solid;
  pointer-events: none;
}

.vulgar-detail__corner--tl {
  top: 0.5rem;
  left: 0.5rem;
  border-width: 1px 0 0 1px;
}

.vulgar-detail__corner--tr {
  top: 0.5rem;
  right: 0.5rem;
  border-width: 1px 1px 0 0;
}

.vulgar-detail__corner--bl {
  bottom: 0.5rem;
  left: 0.5rem;
  border-width: 0 0 1px 1px;
}

.vulgar-detail__corner--br {
  right: 0.5rem;
  bottom: 0.5rem;
  border-width: 0 1px 1px 0;
}

.vulgar-detail__copy {
  padding: clamp(0.8rem, 1.8vw, 1.05rem) clamp(0.85rem, 2vw, 1.2rem) clamp(0.9rem, 2vw, 1.15rem);
  border-top: 1px solid var(--line);
  background: linear-gradient(180deg, color-mix(in srgb, var(--paper-2) 66%, transparent), transparent);
  animation: vulgar-copy-in 0.36s var(--ease-out) both;
}

.vulgar-detail__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
}

.vulgar-detail__index {
  color: var(--gold);
  font-family: var(--font-mono);
  font-size: 0.62rem;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.12em;
  line-height: 1.4;
}

.vulgar-detail__index i {
  color: var(--ink-faint);
  font-style: normal;
}

.vulgar-detail__kind {
  flex: 0 0 auto;
  padding: 0.12rem 0.45rem;
  border: 1px solid color-mix(in srgb, var(--line) 90%, transparent);
  border-radius: var(--radius-pill);
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: 0.58rem;
  letter-spacing: 0.06em;
  line-height: 1.5;
}

.vulgar-detail__label {
  margin-top: 0.65rem;
  color: color-mix(in srgb, var(--gold) 66%, var(--ink-dim));
  font-family: var(--font-mono);
  font-size: 0.58rem;
  letter-spacing: 0.16em;
  line-height: 1.5;
}

.vulgar-detail__label--desc {
  margin-top: 0.72rem;
}

.vulgar-detail__title {
  margin-top: 0.2rem;
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.02rem, 0.96rem + 0.25vw, 1.16rem);
  font-weight: 600;
  letter-spacing: 0.01em;
  line-height: 1.55;
  overflow-wrap: anywhere;
}

.vulgar-detail__desc {
  margin-top: 0.28rem;
  padding-left: 0.7rem;
  border-left: 2px solid color-mix(in srgb, var(--alert) 44%, transparent);
  color: var(--ink-dim);
  font-size: clamp(0.9rem, 0.86rem + 0.15vw, 0.98rem);
  line-height: 1.95;
  text-wrap: pretty;
  overflow-wrap: anywhere;
}

/* ============================================================
   切换动效
   ============================================================ */

.vulgar-swap-enter-active,
.vulgar-swap-leave-active {
  transition:
    opacity 0.24s ease,
    transform 0.32s var(--ease-out);
}

.vulgar-swap-enter-from {
  opacity: 0;
  transform: translateY(10px) scale(0.985);
}

.vulgar-swap-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(1.01);
}

@keyframes vulgar-develop {
  0% {
    filter: saturate(0.55) contrast(1.12) brightness(0.66);
    opacity: 0.25;
    transform: scale(0.988);
  }
  100% {
    filter: none;
    opacity: 1;
    transform: none;
  }
}

@keyframes vulgar-copy-in {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

/* ============================================================
   响应式：≤900 单列 + 2×4 卡片阵列；≤480 收紧字号与留白
   ============================================================ */

/* 桌面（>900）：8 项平均分配右列详情的高度，填满索引区。
   grid 已是 align-items: stretch，列高由右侧 .vulgar-detail 决定；
   这里让索引列撑满该行高，再由各 tab 等分，避免底部留一大块空白。
   ≤900 的单列 2×4 阵列不套用拉伸，保持内容自然高度。 */
@media (min-width: 901px) {
  .vulgar-tabs {
    height: 100%;
    justify-content: space-between;
    gap: clamp(0.4rem, 0.5vw, 0.6rem);
  }

  .vulgar-tab {
    flex: 1 1 0;
    /* 内容本身就高于该值；下限用于极矮视口下维持可点面积。 */
    min-height: 3.5rem;
    padding-block: clamp(0.8rem, 1.2vh, 1.05rem);
  }
}

@media (max-width: 900px) {
  .vulgar-cases__layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .vulgar-tabs {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.4rem;
  }

  .vulgar-tab {
    grid-template-columns: 1.35rem minmax(0, 1fr) 0.5rem;
    gap: 0.45rem;
    padding: 0.56rem 0.6rem;
  }

  .vulgar-tab__title {
    font-size: 0.64rem;
  }

  .vulgar-detail {
    scroll-margin-top: 5.5rem;
  }

  .vulgar-detail__viewport {
    height: clamp(17rem, 50vh, 28rem);
  }
}

@media (max-width: 640px) {
  .vulgar-cases {
    padding: 0.78rem;
  }

  .vulgar-cases::before {
    inset: 0.3rem;
  }

  .vulgar-cases__head {
    align-items: flex-start;
  }

  .vulgar-cases__count b {
    font-size: 1.32rem;
  }

  .vulgar-tabs {
    gap: 0.34rem;
  }

  .vulgar-tab {
    padding: 0.52rem 0.55rem;
  }

  .vulgar-tab__cat {
    font-size: 0.92rem;
  }

  .vulgar-tab__title {
    display: none;
  }

  .vulgar-detail__head {
    padding: 0.55rem 0.7rem;
  }

  .vulgar-detail__viewport {
    height: clamp(16rem, 52vh, 25rem);
    padding: 0.6rem;
  }

  .vulgar-detail__copy {
    padding: 0.78rem 0.75rem 0.9rem;
  }

  .vulgar-detail__desc {
    font-size: 0.82rem;
    line-height: 1.9;
  }
}

@media (max-width: 400px) {
  .vulgar-cases__hint {
    font-size: 0.58rem;
  }

  .vulgar-detail__zoom {
    font-size: 0.56rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .vulgar-detail__ghost,
  .vulgar-detail__viewport::after {
    display: none;
  }
}
</style>
