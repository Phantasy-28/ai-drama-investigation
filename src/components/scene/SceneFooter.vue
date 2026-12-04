<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { isPinned as isGroupPinned } from '@/stores/progress.js'
import { SCENE_META, NAV_SECTIONS } from '@/data/scenes.js'
import {
  completeAndGo,
  goTo,
  isTransitioning,
  isVisited,
  pinAndGo,
} from '@/stores/scene.js'

/**
 * SceneFooter —— 舞台底部的“证据托盘”。
 *
 * - 有 pinGroup：未钉时先盖章/飞卡，再 pinGroup + completeAndGo；
 * - 已钉：按钮显示“已钉上 · 继续”；
 * - 无 pinGroup：直接推进；
 * - 转场中禁用点击，保留焦点环。
 */

const props = defineProps({
  current: {
    type: String,
    required: true,
  },
  pinGroup: {
    type: String,
    default: '',
  },
  next: {
    type: String,
    required: true,
  },
  label: {
    type: String,
    default: '把本章证据贴上线索板',
  },
  continueLabel: {
    type: String,
    default: '继续下一幕',
  },
  pressedLabel: {
    type: String,
    default: '已钉上 · 继续',
  },
  forcePinned: {
    type: Boolean,
    default: false,
  },
})

const hasPin = computed(() => Boolean(props.pinGroup) || props.forcePinned)
const pinned = computed(
  () => props.forcePinned || (props.pinGroup ? isGroupPinned(props.pinGroup) : false),
)
const currentIndex = computed(() => SCENE_META.findIndex((scene) => scene.id === props.current))
const previousScene = computed(() =>
  currentIndex.value > 0 ? SCENE_META[currentIndex.value - 1] : null,
)
const currentSection = computed(
  () => NAV_SECTIONS.find((section) => section.sceneIds?.includes(props.current)) || null,
)
const previousSection = computed(
  () =>
    NAV_SECTIONS.find((section) => section.sceneIds?.includes(previousScene.value?.id)) ||
    null,
)
const showPrevious = computed(
  () =>
    Boolean(previousScene.value) &&
    Boolean(currentSection.value) &&
    currentSection.value.id === previousSection.value?.id,
)
const nextSection = computed(
  () => NAV_SECTIONS.find((section) => section.sceneIds?.includes(props.next)) || null,
)
const nextLabel = computed(() => {
  if (props.current === 'sources') return '回到卷宗'
  return currentSection.value && nextSection.value && currentSection.value.id === nextSection.value.id
    ? '跳转到下一幕'
    : '跳转到下一章'
})
const canGoPrevious = computed(
  () => Boolean(previousScene.value) && isVisited(previousScene.value.id),
)
const busy = ref(false)
const stamping = ref(false)
const flying = ref(false)

let stampTimer = 0
let flyTimer = 0
let busyTimer = 0
let pinTimer = 0

function clearTimers() {
  if (stampTimer) {
    clearTimeout(stampTimer)
    stampTimer = 0
  }
  if (flyTimer) {
    clearTimeout(flyTimer)
    flyTimer = 0
  }
  if (busyTimer) {
    clearTimeout(busyTimer)
    busyTimer = 0
  }
  if (pinTimer) {
    clearTimeout(pinTimer)
    pinTimer = 0
  }
}

const disabled = computed(() => busy.value || isTransitioning.value)

const buttonLabel = computed(() => {
  if (pinned.value) return props.pressedLabel
  return props.label || props.continueLabel
})

const stateLabel = computed(() => {
  if (!hasPin.value) return ''
  return pinned.value ? '已钉上' : '待贴'
})

const liveText = computed(() => {
  if (stamping.value) return '证据已钉上'
  if (hasPin.value && pinned.value) return '已钉上 · 继续'
  return ''
})

function advance() {
  if (disabled.value) return
  const next = props.next
  if (!next) return

  busy.value = true
  if (busyTimer) clearTimeout(busyTimer)
  busyTimer = window.setTimeout(() => {
    busyTimer = 0
    busy.value = false
  }, 620)

  if (!props.pinGroup || pinned.value) {
    completeAndGo(next)
    return
  }

  // 盖章 + 飞卡：先给物理反馈，再把证据钉进线板并推进。
  stamping.value = true
  flying.value = true

  if (stampTimer) clearTimeout(stampTimer)
  stampTimer = window.setTimeout(() => {
    stampTimer = 0
    stamping.value = false
  }, 520)

  if (flyTimer) clearTimeout(flyTimer)
  flyTimer = window.setTimeout(() => {
    flyTimer = 0
    flying.value = false
  }, 680)

  if (pinTimer) clearTimeout(pinTimer)
  pinTimer = window.setTimeout(() => {
    pinTimer = 0
    pinAndGo(props.pinGroup, next)
  }, 420)
}

function goPrevious() {
  if (disabled.value || !previousScene.value) return
  goTo(previousScene.value.id)
}

onBeforeUnmount(clearTimers)
</script>

<template>
  <footer
    class="scene-footer"
    :class="{
      'is-pinned': pinned,
      'is-busy': disabled,
      'is-stamping': stamping,
      'is-flying': flying,
      'has-pin': hasPin,
    }"
    aria-label="证据托盘"
  >
    <div class="scene-footer__tray">
      <div v-if="hasPin" class="scene-footer__meta">
        <span class="scene-footer__kicker">证据托盘</span>
        <span class="scene-footer__state">{{ stateLabel }}</span>
      </div>

      <div class="scene-footer__actions">
        <button
          v-if="showPrevious"
          type="button"
          class="scene-footer__prev"
          :aria-disabled="(!canGoPrevious || disabled) ? 'true' : undefined"
          @click="goPrevious"
        >
          <span class="scene-footer__arrow" aria-hidden="true">←</span>
          <span class="scene-footer__text">跳转到上一幕</span>
        </button>

        <button
          type="button"
          class="scene-footer__btn"
          :class="{ 'is-pinned': pinned }"
          :aria-disabled="disabled ? 'true' : undefined"
          @click="advance"
        >
          <span v-if="hasPin" class="scene-footer__pin" aria-hidden="true"></span>
          <span class="scene-footer__text">{{ nextLabel }}</span>
          <span class="scene-footer__arrow" aria-hidden="true">{{ ' →' }}</span>
        </button>
      </div>

      <span v-if="hasPin" class="scene-footer__stamp" aria-hidden="true">已钉</span>
      <span v-if="pinGroup" class="scene-footer__fly" aria-hidden="true"></span>
    </div>

    <p class="sr-only" aria-live="polite">{{ liveText }}</p>
  </footer>
</template>

<style scoped>
.scene-footer {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 40;
  display: flex;
  justify-content: center;
  padding:
    0.75rem
    max(1rem, env(safe-area-inset-right))
    max(0.85rem, env(safe-area-inset-bottom))
    max(1rem, env(safe-area-inset-left));
  pointer-events: none;
  background: linear-gradient(180deg, transparent, color-mix(in srgb, var(--bg) 72%, transparent) 48%);
}

.scene-footer__tray {
  position: relative;
  display: flex;
  width: min(100%, 62rem);
  align-items: center;
  gap: clamp(0.75rem, 2vw, 1.5rem);
  padding: 0.7rem 0.75rem 0.7rem 1.15rem;
  border: var(--border-width, 1px) solid var(--line);
  border-radius: var(--radius-panel, 30px);
  background:
    repeating-linear-gradient(
        0deg,
        color-mix(in srgb, var(--ink) 2.5%, transparent) 0 1px,
        transparent 1px 4px
      ),
    linear-gradient(150deg, var(--paper-2), var(--paper));
  box-shadow:
    var(--shadow-2, 0 22px 60px -32px rgba(0, 0, 0, 0.6)),
    inset 0 1px 0 color-mix(in srgb, var(--ink) 8%, transparent);
  pointer-events: auto;
}

.scene-footer__tray::before {
  content: "";
  position: absolute;
  inset: 5px;
  border: 1px solid color-mix(in srgb, var(--gold) 22%, transparent);
  border-radius: calc(var(--radius-panel, 30px) - 6px);
  pointer-events: none;
}

.scene-footer__meta {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 0.15rem;
  margin-right: auto;
  padding-left: 0.15rem;
  font-family: var(--font-mono);
  line-height: 1.35;
}

.scene-footer__actions {
  display: flex;
  min-width: 0;
  align-items: center;
  justify-content: flex-end;
  gap: 0.55rem;
  margin-left: auto;
}

.scene-footer__prev {
  display: inline-flex;
  min-height: 2.9rem;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  padding: 0.65rem 1rem;
  border: 1px solid color-mix(in srgb, var(--line) 82%, transparent);
  border-radius: var(--radius-button, 14px);
  background: transparent;
  color: var(--ink-dim);
  font-family: var(--font-serif);
  font-size: clamp(0.86rem, 0.8rem + 0.22vw, 0.98rem);
  letter-spacing: 0.04em;
  line-height: 1.35;
  cursor: pointer;
  transition:
    color var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out),
    transform var(--duration-fast) var(--ease-out);
}

.scene-footer__prev:hover {
  border-color: var(--accent);
  color: var(--accent);
  transform: translateY(-2px);
}

.scene-footer__prev:focus-visible {
  outline: 2px solid var(--focus-ring, var(--accent));
  outline-offset: 3px;
}

.scene-footer__prev[aria-disabled="true"] {
  cursor: not-allowed;
  opacity: 0.5;
}

.scene-footer__kicker {
  color: var(--ink-dim);
  font-size: 0.62rem;
  letter-spacing: 0.2em;
  white-space: nowrap;
}

.scene-footer__state {
  overflow: hidden;
  color: var(--gold);
  font-size: 0.68rem;
  letter-spacing: 0.08em;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.scene-footer.is-pinned .scene-footer__state {
  color: var(--alert);
}

.scene-footer__btn {
  position: relative;
  display: inline-flex;
  min-height: 2.9rem;
  flex: 0 1 auto;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  padding: 0.7rem 1.25rem;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--gold) 52%, var(--line));
  border-radius: var(--radius-button, 14px);
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--paper-2) 74%, transparent), var(--paper));
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(0.92rem, 0.85rem + 0.25vw, 1.05rem);
  letter-spacing: 0.06em;
  line-height: 1.35;
  text-align: center;
  cursor: pointer;
  transition:
    color var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out),
    transform var(--duration-fast) var(--ease-out),
    background-color var(--duration-fast) var(--ease-out);
}

.scene-footer__btn::before {
  content: "";
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(
    0deg,
    color-mix(in srgb, var(--ink) 14%, transparent) 0 1px,
    transparent 1px 4px
  );
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--duration-fast) var(--ease-out);
}

.scene-footer__btn:hover {
  border-color: var(--accent);
  color: var(--accent);
  transform: translateY(-2px);
}

.scene-footer__btn:hover::before {
  opacity: 1;
}

.scene-footer__btn:focus-visible {
  outline: 2px solid var(--focus-ring, var(--accent));
  outline-offset: 3px;
}

.scene-footer.is-busy .scene-footer__btn {
  cursor: progress;
  opacity: 0.72;
}

.scene-footer__btn.is-pinned {
  border-color: color-mix(in srgb, var(--alert) 46%, var(--line));
  color: var(--alert);
}

.scene-footer__pin {
  position: relative;
  width: 0.62rem;
  height: 0.62rem;
  flex: 0 0 auto;
  border: 1px solid color-mix(in srgb, var(--gold) 58%, var(--ink));
  border-radius: 50%;
  background:
    radial-gradient(circle at 34% 30%, rgba(255, 255, 255, 0.62), transparent 42%),
    var(--gold);
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.32);
}

.scene-footer__text {
  position: relative;
  z-index: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.scene-footer__arrow {
  position: relative;
  z-index: 1;
  font-family: var(--font-mono);
  font-size: 0.82em;
  opacity: 0.66;
  transition: transform var(--duration-fast) var(--ease-out);
}

.scene-footer__btn:hover .scene-footer__arrow {
  transform: translateX(3px);
}

.scene-footer__stamp {
  position: absolute;
  top: -0.55rem;
  right: 1.2rem;
  padding: 0.18rem 0.5rem;
  border: 2px solid var(--alert);
  border-radius: var(--radius-stamp, 7px);
  background: color-mix(in srgb, var(--paper) 82%, transparent);
  color: var(--alert);
  font-family: var(--font-serif);
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.22em;
  line-height: 1.4;
  opacity: 0;
  pointer-events: none;
  transform: rotate(-7deg) scale(0.86);
  transform-origin: 50% 50%;
}

.scene-footer.is-pinned .scene-footer__stamp {
  opacity: 0.82;
  transform: rotate(-7deg) scale(1);
}

.scene-footer.is-stamping .scene-footer__stamp {
  animation: scene-stamp-slam 0.5s var(--ease-out, ease-out) both;
}

.scene-footer__fly {
  position: absolute;
  right: 4.6rem;
  bottom: 2.6rem;
  width: 1.15rem;
  height: 1.45rem;
  border: 1px solid var(--line);
  border-radius: 4px;
  background:
    linear-gradient(180deg, var(--paper-2), var(--paper)),
    var(--paper);
  box-shadow: 0 6px 14px -6px var(--shadow-color, rgba(0, 0, 0, 0.5));
  opacity: 0;
  pointer-events: none;
}

.scene-footer.is-flying .scene-footer__fly {
  animation: scene-fly-card 0.68s var(--ease-out, ease-out) both;
}

@keyframes scene-stamp-slam {
  0% {
    opacity: 0;
    transform: rotate(-14deg) scale(1.5) translateY(-0.5rem);
  }
  46% {
    opacity: 1;
    transform: rotate(-5deg) scale(0.94) translateY(0);
  }
  66% {
    transform: rotate(-8deg) scale(1.04);
  }
  100% {
    opacity: 0.86;
    transform: rotate(-7deg) scale(1);
  }
}

@keyframes scene-fly-card {
  0% {
    opacity: 0;
    transform: translate(0, 0) rotate(0deg) scale(0.8);
  }
  18% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translate(1.6rem, -1.4rem) rotate(12deg) scale(0.55);
  }
}

@media (max-width: 640px) {
  .scene-footer {
    padding: 0.55rem max(0.7rem, env(safe-area-inset-right))
      max(0.65rem, env(safe-area-inset-bottom)) max(0.7rem, env(safe-area-inset-left));
  }

  .scene-footer__tray {
    gap: 0.55rem;
    padding: 0.55rem 0.6rem 0.55rem 0.85rem;
    border-radius: var(--radius-card, 22px);
  }

  .scene-footer__meta {
    display: none;
  }

  .scene-footer__actions {
    width: 100%;
  }

  .scene-footer__prev {
    flex: 0 0 auto;
    padding-inline: 0.7rem;
    font-size: 0.82rem;
  }

  .scene-footer__btn {
    width: auto;
    flex: 1 1 auto;
    min-height: 2.75rem;
    padding-inline: 0.75rem;
    font-size: 0.88rem;
    letter-spacing: 0.03em;
  }

  .scene-footer__text {
    white-space: normal;
  }
}

@media (prefers-reduced-motion: reduce) {
  .scene-footer.is-stamping .scene-footer__stamp,
  .scene-footer.is-flying .scene-footer__fly {
    animation: none;
  }
}
</style>
