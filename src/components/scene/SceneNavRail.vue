<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import ThemeToggle from '@/components/layout/ThemeToggle.vue'
import { SCENE_META, NAV_SECTIONS } from '@/data/scenes.js'
import { useFocusTrap } from '@/composables/useFocusTrap.js'
import { useScrollLock } from '@/composables/useScrollLock.js'
import { current, goTo, isTransitioning, isVisited } from '@/stores/scene.js'

/**
 * SceneNavRail —— 左侧场景导航。
 *
 * 收起：细轨 + 圆点 + 当前幕圆角标签（其余幕不显示真名）。
 * 展开：鼠标进入左缘 24px 热区或点按目录按钮，面板 overlay 滑出；
 *       未访问幕显示 ???，已访问显示真名；点击只允许 visited；
 *       锁定项抖动 + tooltip ???。
 * 移动端：左缘圆钮打开全屏抽屉，Esc / 遮罩关闭，无 hover。
 */

const SCENE_BY_ID = Object.fromEntries(SCENE_META.map((scene) => [scene.id, scene]))

const railRef = ref(null)
const panelRef = ref(null)
const handleRef = ref(null)
const open = ref(false)
const compact = ref(false)
const shakeId = ref('')
const lockTipId = ref('')

const currentMeta = computed(
  () => SCENE_META.find((scene) => scene.id === current.value) || SCENE_META[0],
)
const currentSection = computed(
  () => NAV_SECTIONS.find((section) => section.sceneId === current.value) ||
    NAV_SECTIONS.find((section) =>
      ['contentEcology', 'vulgar', 'audience', 'creator'].includes(current.value) &&
      section.id === 'four',
    ) ||
    NAV_SECTIONS.find((section) =>
      ['board', 'ending'].includes(current.value) && section.id === 'seven',
    ) ||
    null,
)
const currentLabel = computed(() => currentSection.value?.short || currentMeta.value?.navLabel || '')

const { lock, unlock } = useScrollLock()
const { deactivate } = useFocusTrap(panelRef, {
  active: computed(() => compact.value && open.value),
  onEscape: () => closePanel(),
})

let closeTimer = 0
let lockTipTimer = 0
let shakeFrame = 0
let mediaQuery = null

function clearCloseTimer() {
  if (closeTimer) {
    clearTimeout(closeTimer)
    closeTimer = 0
  }
}

function clearLockTip() {
  if (lockTipTimer) {
    clearTimeout(lockTipTimer)
    lockTipTimer = 0
  }
  if (shakeFrame) {
    cancelAnimationFrame(shakeFrame)
    shakeFrame = 0
  }
  lockTipId.value = ''
  shakeId.value = ''
}

function soundLocked(id) {
  clearLockTip()
  shakeFrame = requestAnimationFrame(() => {
    shakeFrame = 0
    shakeId.value = id
    lockTipId.value = id
    lockTipTimer = window.setTimeout(() => {
      lockTipTimer = 0
      shakeId.value = ''
      lockTipId.value = ''
    }, 900)
  })
}

function openPanel() {
  clearCloseTimer()
  if (open.value) return
  open.value = true
  if (compact.value) lock()
}

function closePanel({ restore = false } = {}) {
  clearCloseTimer()
  if (!open.value) return
  open.value = false
  unlock()
  clearLockTip()

  if (!compact.value) deactivate()
  if (restore && !compact.value) {
    const target = railRef.value?.querySelector('.scene-nav__expand')
    if (target && typeof target.focus === 'function') {
      target.focus({ preventScroll: true })
    }
  }
}

function togglePanel() {
  if (open.value) {
    closePanel({ restore: true })
    return
  }

  openPanel()

  if (!compact.value) {
    nextTick(() => {
      const closeButton = panelRef.value?.querySelector('.scene-nav__close')
      if (closeButton && typeof closeButton.focus === 'function') {
        closeButton.focus({ preventScroll: true })
      }
    })
  }
}

function scheduleClose() {
  if (compact.value) return
  clearCloseTimer()
  closeTimer = window.setTimeout(() => {
    closeTimer = 0
    closePanel()
  }, 240)
}

function handleEnter() {
  if (compact.value) return
  openPanel()
}

function handleLeave() {
  if (compact.value) return
  scheduleClose()
}

function handlePanelEnter() {
  if (compact.value) return
  clearCloseTimer()
}

function choose(scene) {
  if (isTransitioning.value) return

  if (!isVisited(scene.id)) {
    soundLocked(scene.id)
    return
  }

  if (scene.id !== current.value) {
    const moved = goTo(scene.id)
    if (!moved) return
  }
  closePanel()

  if (!compact.value) {
    nextTick(() => {
      const main = document.getElementById('main')
      if (main && typeof main.focus === 'function') {
        main.focus({ preventScroll: true })
      }
    })
  }
}

function chooseSection(section) {
  const scene = SCENE_BY_ID[section?.sceneId]
  if (scene) choose(scene)
}

function handleWindowKeydown(event) {
  if (event.key !== 'Escape') return
  if (!open.value || compact.value) return
  if (event.defaultPrevented) return
  event.preventDefault()
  closePanel({ restore: true })
}

function updateCompact() {
  const next = mediaQuery ? mediaQuery.matches : false
  if (next === compact.value) return
  compact.value = next

  if (!next) {
    unlock()
  } else if (open.value) {
    lock()
  }
}

onMounted(() => {
  mediaQuery = window.matchMedia('(max-width: 899px)')
  compact.value = mediaQuery.matches
  if (typeof mediaQuery.addEventListener === 'function') {
    mediaQuery.addEventListener('change', updateCompact)
  } else if (typeof mediaQuery.addListener === 'function') {
    mediaQuery.addListener(updateCompact)
  }
  window.addEventListener('keydown', handleWindowKeydown)
})

watch(current, () => {
  if (open.value) closePanel()
})

onBeforeUnmount(() => {
  clearCloseTimer()
  clearLockTip()
  unlock()
  deactivate()
  window.removeEventListener('keydown', handleWindowKeydown)
  if (mediaQuery) {
    if (typeof mediaQuery.removeEventListener === 'function') {
      mediaQuery.removeEventListener('change', updateCompact)
    } else if (typeof mediaQuery.removeListener === 'function') {
      mediaQuery.removeListener(updateCompact)
    }
  }
  mediaQuery = null
})
</script>

<template>
  <aside
    class="scene-nav"
    :class="{ 'is-open': open, 'is-compact': compact }"
    aria-label="场景导航"
  >
    <!-- 左缘 24px 热区：桌面 hover 展开 -->
    <div class="scene-nav__hot" aria-hidden="true" @mouseenter="handleEnter"></div>

    <nav
      ref="railRef"
      class="scene-nav__rail"
      aria-label="场景导航（收起）"
      @mouseenter="handleEnter"
      @mouseleave="handleLeave"
    >
      <button
        type="button"
        class="scene-nav__expand"
        :aria-expanded="open ? 'true' : 'false'"
        aria-label="展开场景导航"
        @click="togglePanel"
      >
        <span class="scene-nav__expand-glyph" aria-hidden="true">
          <i></i><i></i><i></i>
        </span>
      </button>

      <span class="scene-nav__rail-line" aria-hidden="true"></span>

      <button
        v-for="section in NAV_SECTIONS"
        :key="section.id"
        type="button"
        class="scene-nav__dot-item"
        :class="{
          'is-current': currentSection?.id === section.id,
          'is-visited': isVisited(section.sceneId),
          'is-locked': !isVisited(section.sceneId),
          'is-shaking': shakeId === section.sceneId,
        }"
        :aria-label="
          currentSection?.id === section.id
            ? `当前：${section.short}`
            : isVisited(section.sceneId)
              ? `前往${section.short}`
              : '未解锁章节'
        "
        :aria-current="currentSection?.id === section.id ? 'step' : undefined"
        @click="chooseSection(section)"
      >
        <span class="scene-nav__dot" aria-hidden="true"></span>
        <span v-if="currentSection?.id === section.id" class="scene-nav__current-label">
          {{ section.short }}
        </span>
        <span
          v-if="lockTipId === section.sceneId && !open"
          class="scene-nav__tip"
          role="status"
        >
          ???
        </span>
      </button>
    </nav>

    <Transition name="scene-nav-scrim">
      <div
        v-if="open && compact"
        class="scene-nav__scrim"
        aria-hidden="true"
        @click="closePanel({ restore: true })"
      ></div>
    </Transition>

    <Transition name="scene-nav-panel">
      <div
        v-if="open"
        ref="panelRef"
        class="scene-nav__panel"
        :role="compact ? 'dialog' : undefined"
        :aria-modal="compact ? 'true' : undefined"
        :aria-label="compact ? '场景导航' : undefined"
        @mouseenter="handlePanelEnter"
        @mouseleave="handleLeave"
      >
        <header class="scene-nav__head">
          <p class="scene-nav__title">案卷目录</p>
          <button
            type="button"
            class="scene-nav__close"
            aria-label="关闭场景导航"
            @click="closePanel({ restore: true })"
          >
            ×
          </button>
        </header>

        <nav class="scene-nav__list-wrap" aria-label="八节目录">
          <ol class="scene-nav__list">
            <li
              v-for="section in NAV_SECTIONS"
              :key="section.id"
              class="scene-nav__row"
            >
              <button
                type="button"
                class="scene-nav__item"
                :class="{
                  'is-current': currentSection?.id === section.id,
                  'is-visited': isVisited(section.sceneId),
                  'is-locked': !isVisited(section.sceneId),
                  'is-shaking': shakeId === section.sceneId,
                }"
                :aria-current="currentSection?.id === section.id ? 'step' : undefined"
                :aria-disabled="!isVisited(section.sceneId) ? 'true' : undefined"
                @click="chooseSection(section)"
              >
                <span class="scene-nav__item-dot" aria-hidden="true"></span>
                <span class="scene-nav__label">
                  {{ isVisited(section.sceneId) ? section.label : '???' }}
                </span>
                <span
                  v-if="currentSection?.id === section.id"
                  class="scene-nav__badge"
                >
                  当前
                </span>
                <span
                  v-if="lockTipId === section.sceneId"
                  class="scene-nav__tip"
                  role="status"
                >
                  ???
                </span>
              </button>
            </li>
          </ol>
        </nav>

        <footer class="scene-nav__foot">
          <ThemeToggle variant="nav" />
          <a class="scene-nav__static" href="?static=1">静态阅读</a>
        </footer>
      </div>
    </Transition>

    <button
      v-if="compact"
      ref="handleRef"
      type="button"
      class="scene-nav__handle"
      aria-label="打开场景导航"
      :aria-expanded="open ? 'true' : 'false'"
      @click="togglePanel"
    >
      <span class="scene-nav__handle-tab" aria-hidden="true">
        <span class="scene-nav__handle-dots">
          <i></i><i></i><i></i>
        </span>
      </span>
    </button>

    <p class="sr-only" aria-live="polite">
      {{ currentLabel ? `当前章节：${currentLabel}` : '' }}
    </p>
  </aside>
</template>

<style scoped>
.scene-nav {
  position: static;
  z-index: 120;
  color: var(--ink);
}

/* ============================================================
   左缘热区 / 收起细轨
   ============================================================ */

.scene-nav__hot {
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  z-index: 90;
  width: 1.5rem;
}

.scene-nav__rail {
  position: fixed;
  top: 50%;
  left: 0;
  z-index: 100;
  display: flex;
  width: 3.15rem;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  padding: 0.7rem 0.4rem;
  border: var(--border-width, 1px) solid var(--line);
  border-left: 0;
  border-radius: 0 var(--radius-panel, 30px) var(--radius-panel, 30px) 0;
  background:
    linear-gradient(180deg, var(--paper-soft), transparent 28%),
    color-mix(in srgb, var(--bg) 62%, transparent);
  box-shadow: var(--shadow-2, 0 22px 60px -32px rgba(0, 0, 0, 0.5));
  transform: translateY(-50%);
  backdrop-filter: blur(6px);
  transition:
    opacity 0.28s var(--ease-out),
    transform 0.28s var(--ease-out);
}

.scene-nav.is-open .scene-nav__rail {
  pointer-events: none;
  opacity: 0;
  transform: translate(-1.2rem, -50%);
}

.scene-nav__expand {
  display: grid;
  width: 1.7rem;
  height: 1.7rem;
  flex: 0 0 auto;
  place-items: center;
  border: 1px solid var(--line);
  border-radius: var(--radius-pill);
  background: var(--paper);
  color: var(--ink-dim);
  cursor: pointer;
  transition:
    color var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out);
}

.scene-nav__expand:hover,
.scene-nav__expand:focus-visible {
  border-color: var(--accent);
  color: var(--accent);
}

.scene-nav__expand:focus-visible {
  outline: 2px solid var(--focus-ring, var(--accent));
  outline-offset: 2px;
}

.scene-nav__expand-glyph {
  display: grid;
  width: 0.72rem;
  gap: 0.15rem;
}

.scene-nav__expand-glyph i {
  display: block;
  height: 1px;
  background: currentColor;
}

.scene-nav__rail-line {
  position: absolute;
  top: 3.3rem;
  bottom: 1rem;
  left: 50%;
  width: 1px;
  background: linear-gradient(180deg, transparent, var(--line) 12% 88%, transparent);
  transform: translateX(-50%);
}

.scene-nav__dot-item {
  position: relative;
  display: grid;
  width: 1.9rem;
  height: 1.1rem;
  flex: 0 0 auto;
  place-items: center;
  border: 0;
  border-radius: var(--radius-pill);
  background: transparent;
  cursor: pointer;
}

.scene-nav__dot-item:focus-visible {
  outline: 2px solid var(--focus-ring, var(--accent));
  outline-offset: 1px;
}

.scene-nav__dot {
  display: block;
  width: 0.44rem;
  height: 0.44rem;
  border: 1px solid color-mix(in srgb, var(--ink-dim) 55%, transparent);
  border-radius: 50%;
  background: transparent;
  transition:
    transform var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out);
}

.scene-nav__dot-item.is-visited .scene-nav__dot {
  border-color: color-mix(in srgb, var(--gold) 62%, var(--line));
  background: color-mix(in srgb, var(--gold) 52%, var(--paper));
}

.scene-nav__dot-item.is-current .scene-nav__dot {
  width: 0.58rem;
  height: 0.58rem;
  border-color: var(--alert);
  background: var(--alert);
  box-shadow:
    0 0 0 3px var(--alert-soft),
    0 0 10px color-mix(in srgb, var(--alert) 55%, transparent);
  animation: scene-dot-pulse 2.6s ease-in-out infinite;
}

.scene-nav__dot-item.is-locked {
  cursor: not-allowed;
}

.scene-nav__dot-item.is-locked .scene-nav__dot {
  border-color: color-mix(in srgb, var(--ink-dim) 30%, transparent);
  opacity: 0.55;
}

.scene-nav__dot-item:hover .scene-nav__dot {
  transform: scale(1.25);
}

.scene-nav__current-label {
  position: absolute;
  top: 50%;
  left: 1.6rem;
  z-index: 3;
  max-width: 8.5rem;
  padding: 0.18rem 0.65rem;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: var(--radius-pill);
  background: color-mix(in srgb, var(--paper) 94%, transparent);
  box-shadow: var(--shadow-1, 0 10px 30px -20px rgba(0, 0, 0, 0.6));
  color: var(--ink);
  font-family: var(--font-mono);
  font-size: 0.64rem;
  letter-spacing: 0.08em;
  line-height: 1.5;
  text-overflow: ellipsis;
  transform: translateY(-50%);
  white-space: nowrap;
}

.scene-nav.is-open .scene-nav__current-label {
  opacity: 0;
}

.scene-nav__tip {
  position: absolute;
  top: 50%;
  left: 1.75rem;
  z-index: 5;
  padding: 0.08rem 0.4rem;
  border: 1px solid var(--alert);
  border-radius: var(--radius-sm, 8px);
  background: var(--paper);
  color: var(--alert);
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.08em;
  line-height: 1.5;
  pointer-events: none;
  transform: translateY(-50%);
  animation: scene-tip-in 0.18s var(--ease-out) both;
}

.scene-nav__dot-item.is-shaking,
.scene-nav__item.is-shaking {
  animation: scene-nav-shake 0.4s var(--ease-out);
}

/* ============================================================
   展开面板
   ============================================================ */

.scene-nav__scrim {
  position: fixed;
  inset: 0;
  z-index: 105;
  background: var(--scrim);
  backdrop-filter: blur(2px);
}

.scene-nav__panel {
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  z-index: 110;
  display: flex;
  width: min(15.5rem, 88vw);
  max-width: 100vw;
  flex-direction: column;
  padding: 1.1rem 1rem max(1rem, env(safe-area-inset-bottom));
  border-right: 1px solid var(--line);
  border-radius: 0 var(--radius-panel, 30px) var(--radius-panel, 30px) 0;
  background:
    repeating-linear-gradient(
      0deg,
      color-mix(in srgb, var(--ink) 2.2%, transparent) 0 1px,
      transparent 1px 5px
    ),
    linear-gradient(165deg, var(--paper-2), var(--paper));
  box-shadow: var(--shadow-3, 0 32px 90px -42px rgba(0, 0, 0, 0.8));
}

.scene-nav.is-compact .scene-nav__panel {
  width: min(19rem, 88vw);
}

.scene-nav__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding-bottom: 0.7rem;
  border-bottom: 1px solid var(--line);
}

.scene-nav__title {
  margin: 0;
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: 1rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  line-height: 1.4;
}

.scene-nav__close {
  display: grid;
  width: 2rem;
  height: 2rem;
  place-items: center;
  border: 1px solid var(--line);
  border-radius: var(--radius-pill);
  background: transparent;
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: 1rem;
  line-height: 1;
  cursor: pointer;
}

.scene-nav__close:hover,
.scene-nav__close:focus-visible {
  border-color: var(--accent);
  color: var(--accent);
}

.scene-nav__close:focus-visible {
  outline: 2px solid var(--focus-ring, var(--accent));
  outline-offset: 2px;
}

.scene-nav__list-wrap {
  min-height: 0;
  flex: 1 1 auto;
  margin-top: 0.5rem;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
}

.scene-nav__list {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.scene-nav__row {
  margin: 0;
  padding: 0;
}

.scene-nav__item {
  position: relative;
  display: flex;
  width: 100%;
  align-items: center;
  gap: 0.6rem;
  padding: 0.52rem 0.55rem;
  border: 1px solid transparent;
  border-radius: var(--radius-sm, 12px);
  background: transparent;
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: 0.76rem;
  letter-spacing: 0.04em;
  line-height: 1.5;
  text-align: left;
  cursor: pointer;
  transition:
    color var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out);
}

.scene-nav__item:hover {
  border-color: color-mix(in srgb, var(--line) 82%, transparent);
  background: color-mix(in srgb, var(--ink) 4%, transparent);
  color: var(--ink);
}

.scene-nav__item:focus-visible {
  outline: 2px solid var(--focus-ring, var(--accent));
  outline-offset: -2px;
}

.scene-nav__item-dot {
  display: block;
  width: 0.4rem;
  height: 0.4rem;
  flex: 0 0 auto;
  border: 1px solid color-mix(in srgb, var(--ink-dim) 50%, transparent);
  border-radius: 50%;
}

.scene-nav__item.is-visited .scene-nav__item-dot {
  border-color: color-mix(in srgb, var(--gold) 62%, var(--line));
  background: color-mix(in srgb, var(--gold) 50%, var(--paper));
}

.scene-nav__item.is-current {
  border-color: color-mix(in srgb, var(--alert) 42%, var(--line));
  background: color-mix(in srgb, var(--alert) 8%, transparent);
  color: var(--ink);
}

.scene-nav__item.is-current .scene-nav__item-dot {
  border-color: var(--alert);
  background: var(--alert);
  box-shadow: 0 0 0 3px var(--alert-soft);
}

.scene-nav__item.is-locked {
  cursor: not-allowed;
  opacity: 0.72;
}

.scene-nav__label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.scene-nav__item.is-locked .scene-nav__label {
  color: color-mix(in srgb, var(--ink-dim) 72%, transparent);
  letter-spacing: 0.22em;
}

.scene-nav__badge {
  margin-left: auto;
  padding: 0.05rem 0.4rem;
  border: 1px solid color-mix(in srgb, var(--alert) 48%, var(--line));
  border-radius: var(--radius-pill);
  color: var(--alert);
  font-size: 0.56rem;
  letter-spacing: 0.12em;
  line-height: 1.6;
  white-space: nowrap;
}

.scene-nav__item .scene-nav__tip {
  top: 50%;
  right: 0.4rem;
  left: auto;
}

.scene-nav__foot {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding-top: 0.8rem;
  border-top: 1px solid var(--line);
}

.scene-nav__static {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 2.1rem;
  border: 1px dashed var(--line);
  border-radius: var(--radius-sm, 12px);
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: 0.66rem;
  letter-spacing: 0.1em;
  text-align: center;
  text-decoration: none;
  transition:
    color var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out);
}

.scene-nav__static:hover,
.scene-nav__static:focus-visible {
  border-color: var(--accent);
  color: var(--accent);
}

.scene-nav__static:focus-visible {
  outline: 2px solid var(--focus-ring, var(--accent));
  outline-offset: 2px;
}

/* ============================================================
   移动端把手
   ============================================================ */

.scene-nav__handle {
  position: fixed;
  top: 50%;
  left: 0;
  z-index: 100;
  display: flex;
  width: 2.2rem;
  height: 4rem;
  align-items: center;
  justify-content: flex-start;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--ink-dim);
  cursor: pointer;
  transform: translateY(-50%);
}

/* 可见拉手只占 1.05rem，落在章节左侧留白内；外层 2.2rem 命中区不压正文。 */
.scene-nav__handle-tab {
  display: flex;
  width: 1.05rem;
  height: 3.3rem;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--line);
  border-left: 0;
  border-radius: 0 var(--radius-pill) var(--radius-pill) 0;
  background:
    linear-gradient(160deg, var(--paper-2), var(--paper));
  box-shadow: var(--shadow-2, 0 22px 60px -32px rgba(0, 0, 0, 0.5));
  transition:
    border-color var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out);
}

.scene-nav__handle:hover .scene-nav__handle-tab {
  border-color: var(--accent);
}

.scene-nav__handle:focus-visible {
  outline: none;
}

.scene-nav__handle:focus-visible .scene-nav__handle-tab {
  outline: 2px solid var(--focus-ring, var(--accent));
  outline-offset: 2px;
}

.scene-nav__handle-dots {
  display: grid;
  gap: 0.22rem;
}

.scene-nav__handle-dots i {
  display: block;
  width: 0.28rem;
  height: 0.28rem;
  border-radius: 50%;
  background: var(--gold);
}

.scene-nav__handle-dots i:nth-child(2) {
  background: var(--alert);
}

/* ============================================================
   Vue transitions
   ============================================================ */

.scene-nav-panel-enter-active,
.scene-nav-panel-leave-active {
  transition:
    transform 0.34s var(--ease-out),
    opacity 0.3s var(--ease-out);
}

.scene-nav-panel-enter-from,
.scene-nav-panel-leave-to {
  opacity: 0.4;
  transform: translateX(-104%);
}

.scene-nav-scrim-enter-active,
.scene-nav-scrim-leave-active {
  transition: opacity 0.28s var(--ease-out);
}

.scene-nav-scrim-enter-from,
.scene-nav-scrim-leave-to {
  opacity: 0;
}

@keyframes scene-dot-pulse {
  0%,
  100% {
    box-shadow:
      0 0 0 3px var(--alert-soft),
      0 0 10px color-mix(in srgb, var(--alert) 45%, transparent);
  }
  50% {
    box-shadow:
      0 0 0 5px transparent,
      0 0 16px color-mix(in srgb, var(--alert) 30%, transparent);
  }
}

@keyframes scene-nav-shake {
  0%,
  100% {
    transform: translateX(0);
  }
  22% {
    transform: translateX(-3px);
  }
  44% {
    transform: translateX(3px);
  }
  66% {
    transform: translateX(-2px);
  }
  84% {
    transform: translateX(2px);
  }
}

@keyframes scene-tip-in {
  from {
    opacity: 0;
    transform: translate(0.25rem, -50%);
  }
  to {
    opacity: 1;
    transform: translate(0, -50%);
  }
}

/* ============================================================
   响应式
   ============================================================ */

@media (max-width: 899px) {
  .scene-nav__hot,
  .scene-nav__rail {
    display: none;
  }

  .scene-nav__panel {
    border-radius: 0 var(--radius-panel, 30px) var(--radius-panel, 30px) 0;
  }
}

@media (max-height: 720px) and (min-width: 900px) {
  .scene-nav__rail {
    gap: 0.15rem;
    padding-block: 0.5rem;
  }

  .scene-nav__dot-item {
    height: 0.92rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .scene-nav__dot-item.is-current .scene-nav__dot {
    animation: none;
  }

  .scene-nav__dot-item.is-shaking,
  .scene-nav__item.is-shaking {
    animation: none;
  }
}
</style>
