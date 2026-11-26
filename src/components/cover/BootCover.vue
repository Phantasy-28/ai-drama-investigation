<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { BOOT } from '@/data/boot.js'
import ThemeToggle from '@/components/layout/ThemeToggle.vue'
import { useReducedMotion } from '@/composables/useReducedMotion.js'
import { useScrollLock } from '@/composables/useScrollLock.js'
import { useFocusTrap } from '@/composables/useFocusTrap.js'
import CrtGenerator from './CrtGenerator.vue'
import FloodOverlay from './FloodOverlay.vue'

gsap.registerPlugin(ScrollTrigger)

/**
 * BootCover —— 开屏 / 卷宗封面。
 *
 * full 动效：固定全屏层，打字机 → CRT 生成 → 闸门 → 热搜洪水 → 立案进入正文；
 * reduced / static：同一套内容改为文档流里的静态封面（不锁滚动、不跑动画），
 * 读者可直接往下读正文，生成器与洪水只呈现最终状态。
 */
const { motion } = useReducedMotion()

const inline = computed(() => motion.value !== 'full')
const instant = computed(() => motion.value !== 'full')

const visible = ref(true)
const closing = ref(false)
const entering = ref(false)
const floodOpen = ref(false)
const floodTags = ref([])
const crtFlash = ref(false)

const bootRef = ref(null)

const { lock, unlock } = useScrollLock()

useFocusTrap(bootRef, {
  active: computed(() => visible.value && !inline.value),
  onEscape: () => enterBody('escape'),
  initialFocus: () => bootRef.value,
  restoreFocus: false,
})

let disposed = false
let closeTimer = 0
let flashTimer = 0
let refreshFrame = 0

function clearTimers() {
  if (closeTimer) {
    window.clearTimeout(closeTimer)
    closeTimer = 0
  }
  if (flashTimer) {
    window.clearTimeout(flashTimer)
    flashTimer = 0
  }
  if (refreshFrame) {
    cancelAnimationFrame(refreshFrame)
    refreshFrame = 0
  }
  crtFlash.value = false
}

function scheduleRefresh() {
  if (disposed) return
  if (refreshFrame) cancelAnimationFrame(refreshFrame)
  refreshFrame = requestAnimationFrame(() => {
    refreshFrame = 0
    if (!disposed) ScrollTrigger.refresh()
  })
}

function focusMain(shouldScroll) {
  if (typeof document === 'undefined') return
  const main = document.getElementById('main')
  if (!main) return

  try {
    main.focus({ preventScroll: true })
  } catch (error) {
    main.focus()
  }

  if (shouldScroll) {
    main.scrollIntoView({
      behavior: instant.value ? 'auto' : 'smooth',
      block: 'start',
    })
  }
}

function markEntered() {
  if (typeof document === 'undefined') return
  document.documentElement.dataset.coverEntered = '1'
  window.dispatchEvent(new CustomEvent('cover:entered'))
}

function enterBody() {
  if (entering.value) return

  if (flashTimer) {
    window.clearTimeout(flashTimer)
    flashTimer = 0
    crtFlash.value = false
  }

  if (inline.value) {
    floodOpen.value = false
    unlock()
    markEntered()
    nextTick(() => {
      focusMain(true)
      scheduleRefresh()
    })
    return
  }

  entering.value = true
  clearTimers()
  closing.value = true
  markEntered()

  closeTimer = window.setTimeout(() => {
    closeTimer = 0
    visible.value = false
    unlock()

    nextTick(() => {
      focusMain(false)
      scheduleRefresh()
    })
  }, 660)
}

function handleGate(tags) {
  if (entering.value || floodOpen.value) return

  floodTags.value = Array.isArray(tags) ? tags.slice() : []

  if (instant.value) {
    floodOpen.value = true
    lock()
    return
  }

  crtFlash.value = true
  flashTimer = window.setTimeout(() => {
    flashTimer = 0
    crtFlash.value = false
    floodOpen.value = true
  }, 900)
}

function handleDocumentKeydown(event) {
  if (event.key !== 'Escape') return
  if (!inline.value || floodOpen.value) return
  if (!visible.value || entering.value) return
  if (document.documentElement.dataset.coverEntered === '1') return
  event.preventDefault()
  enterBody('escape')
}

watch(inline, (isInline) => {
  if (isInline) {
    if (entering.value) {
      visible.value = false
      unlock()
      scheduleRefresh()
      return
    }
    if (!floodOpen.value) unlock()
    closing.value = false
    scheduleRefresh()
    return
  }

  if (entering.value || document.documentElement.dataset.coverEntered === '1') {
    visible.value = false
    unlock()
    scheduleRefresh()
    return
  }

  if (visible.value) lock()
  scheduleRefresh()
})

onMounted(() => {
  if (!inline.value) lock()
  else scheduleRefresh()

  document.addEventListener('keydown', handleDocumentKeydown)
})

onBeforeUnmount(() => {
  disposed = true
  document.removeEventListener('keydown', handleDocumentKeydown)
  clearTimers()
  unlock()
})
</script>

<template>
  <div
    v-if="visible"
    ref="bootRef"
    class="boot"
    :class="{
      'boot--inline': inline,
      'boot--leaving': closing,
      'boot--flooded': floodOpen,
    }"
    :role="inline ? 'region' : 'dialog'"
    :aria-modal="inline ? undefined : 'true'"
    aria-labelledby="boot-title"
    :tabindex="inline ? undefined : -1"
  >
    <div class="boot__theme">
      <ThemeToggle variant="boot" />
    </div>

    <div v-if="!floodOpen" class="boot__meta" aria-hidden="true">
      <span>{{ BOOT.caseFile }}</span>
      <span>{{ BOOT.caseFileMeta }}</span>
    </div>

    <div class="boot__inner">
      <div class="boot__head">
        <p class="boot__kicker">{{ BOOT.kicker }}</p>
        <h1 id="boot-title" class="boot__title">
          <span class="boot__title-lead">{{ BOOT.title }}</span>
          <em class="boot__title-em">{{ BOOT.titleEm }}</em>
        </h1>
        <div class="boot__cause">
          <span class="boot__cause-tag">{{ BOOT.causeTag }}</span>
          <p>{{ BOOT.cause }}</p>
        </div>
      </div>

      <CrtGenerator :instant="instant" :flash="crtFlash" @gate="handleGate" />

      <button
        v-if="!floodOpen"
        type="button"
        class="boot__skip"
        @click="enterBody('skip')"
      >
        {{ BOOT.flood.skip }}
      </button>
    </div>

    <FloodOverlay
      v-if="floodOpen"
      :extra-tags="floodTags"
      :instant="instant"
      :trap-focus="inline"
      @enter="enterBody('enter')"
    />
  </div>
</template>

<style scoped>
.boot {
  position: fixed;
  inset: 0;
  z-index: var(--z-boot);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding:
    max(clamp(4.8rem, 9vh, 7rem), calc(env(safe-area-inset-top) + 4.5rem))
    var(--gutter)
    max(clamp(3rem, 7vh, 5rem), env(safe-area-inset-bottom));
  background:
    radial-gradient(ellipse 62% 38% at 50% 0%, var(--accent-soft), transparent 68%),
    radial-gradient(ellipse 44% 32% at 50% 100%, var(--alert-soft), transparent 74%),
    linear-gradient(180deg, var(--bg) 0%, var(--bg-2) 100%);
  color: var(--ink);
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  transition:
    opacity 0.62s ease,
    visibility 0.62s ease;
}

.boot::before {
  content: "";
  position: fixed;
  inset: 0;
  z-index: 0;
  background: repeating-linear-gradient(
    0deg,
    transparent 0 3px,
    color-mix(in srgb, var(--ink) 3.5%, transparent) 3px 4px
  );
  opacity: 0.55;
  pointer-events: none;
}

.boot::after {
  content: "";
  position: fixed;
  inset: 0;
  z-index: 0;
  background: radial-gradient(ellipse at 50% 46%, transparent 42%, rgba(0, 0, 0, 0.22) 100%);
  pointer-events: none;
}

.boot--inline::before,
.boot--inline::after {
  position: absolute;
}

.boot:focus,
.boot:focus-visible {
  outline: none;
}

.boot__inner {
  position: relative;
  z-index: 1;
  width: min(100%, 46rem);
  margin-block: auto;
}

.boot__theme {
  position: absolute;
  top: max(var(--space-4), env(safe-area-inset-top));
  right: var(--gutter);
  z-index: 60;
}

.boot:not(.boot--inline) .boot__theme {
  position: fixed;
  top: max(var(--space-5), env(safe-area-inset-top));
  right: max(var(--space-5), env(safe-area-inset-right));
}

.boot__meta {
  position: fixed;
  bottom: max(var(--space-3), env(safe-area-inset-bottom));
  left: max(var(--space-5), env(safe-area-inset-left));
  z-index: 55;
  display: flex;
  flex-direction: column;
  gap: 0.18rem;
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: 0.6rem;
  letter-spacing: 0.14em;
  line-height: 1.5;
  opacity: 0.72;
}

.boot--inline .boot__meta {
  position: absolute;
}

.boot__head {
  margin-bottom: clamp(1.15rem, 2.6vh, 1.8rem);
  text-align: center;
}

.boot__kicker {
  margin-bottom: 0.65rem;
  color: var(--accent);
  font-family: var(--font-mono);
  font-size: clamp(0.6rem, 1vw, 0.7rem);
  letter-spacing: 0.32em;
  line-height: 1.6;
}

.boot__title {
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.45rem, 1.1rem + 1.8vw, 2.2rem);
  font-weight: 600;
  line-height: 1.4;
  letter-spacing: 0.01em;
  text-wrap: balance;
}

.boot__title em {
  color: var(--alert);
  font-style: normal;
}

/* 让「AI 短剧狂飙：」与问句各占一行，避免 1440 下问句被拦腰折断。 */
.boot__title-lead,
.boot__title-em {
  display: block;
}

.boot__title-em {
  max-width: 100%;
  text-wrap: balance;
}

.boot__cause {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.4rem 0.65rem;
  max-width: 46rem;
  margin: 0.85rem auto 0;
  padding: 0.5rem 0.35rem;
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
  text-align: left;
}

.boot__cause-tag {
  flex: 0 0 auto;
  padding: 0.12rem 0.5rem;
  border-radius: var(--radius-sm);
  background: var(--alert);
  color: #f7f1e3;
  font-family: var(--font-mono);
  font-size: 0.6rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  line-height: 1.7;
}

.boot__cause p {
  flex: 1 1 18rem;
  min-width: min(100%, 16rem);
  color: var(--ink-dim);
  font-size: clamp(0.72rem, 1.2vw, 0.82rem);
  line-height: 1.75;
}

.boot__skip {
  position: relative;
  z-index: 50;
  display: block;
  margin: 1.1rem auto 0;
  padding: 0.15rem 0.1rem 0.25rem;
  border-bottom: 1px dashed var(--line);
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.12em;
  line-height: 1.6;
  text-align: center;
  transition:
    color var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out);
}

.boot__skip:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.boot--leaving {
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
}

.boot--inline {
  position: relative;
  inset: auto;
  z-index: 1;
  min-height: 100svh;
  overflow: visible;
  border-bottom: 1px solid var(--line);
}

.boot--inline.boot--flooded {
  z-index: 400;
}

@media (min-width: 900px) {
  .boot--inline {
    margin-left: var(--nav-width);
  }
}

@media (max-width: 899px) {
  .boot {
    padding-top: calc(env(safe-area-inset-top) + clamp(4.5rem, 9vh, 6rem));
  }

  .boot--inline {
    padding-top: calc(
      var(--mobile-bar-height) + env(safe-area-inset-top) + clamp(4.5rem, 10vh, 6rem)
    );
  }

  .boot--inline .boot__theme {
    top: calc(var(--mobile-bar-height) + env(safe-area-inset-top) + var(--space-3));
    right: var(--gutter);
  }
}

@media (max-width: 720px) {
  .boot {
    padding-right: var(--space-5);
    padding-left: var(--space-5);
  }

  .boot__meta {
    display: none;
  }

  .boot__title {
    font-size: clamp(1.3rem, 5.4vw, 1.65rem);
  }

  .boot__cause {
    gap: 0.35rem 0.5rem;
    padding: 0.45rem 0.1rem;
  }

  .boot__cause p {
    font-size: 0.7rem;
    line-height: 1.65;
  }

  .boot__skip {
    font-size: 0.66rem;
  }
}

@media (max-height: 760px) and (min-width: 900px) {
  .boot {
    padding-top: 4rem;
  }

  .boot__kicker {
    display: none;
  }

  .boot__head {
    margin-bottom: 0.9rem;
  }

  .boot__title {
    font-size: 1.5rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .boot {
    transition: none;
  }
}
</style>
