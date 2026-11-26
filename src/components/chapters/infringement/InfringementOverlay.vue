<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import FaceExperiment from './FaceExperiment.vue'
import InfringementCardLead from './InfringementCardLead.vue'
import VoiceBlindTest from './VoiceBlindTest.vue'
import WashTest from './WashTest.vue'
import { CARDS, FLOW } from '@/data/chapters/infringement.js'
import { state } from '@/stores/progress.js'
import { useScrollLock } from '@/composables/useScrollLock.js'
import { useFocusTrap } from '@/composables/useFocusTrap.js'
import { useReducedMotion } from '@/composables/useReducedMotion.js'

/**
 * 三张卡的子幕。
 * - Teleport 到 body，全屏 100dvh，内部可滚动；
 * - 打开：锁 body 滚动 + 焦点陷阱；Esc / 返回可提前退出（不标记完成）；
 * - 子组件 emit complete → 立即标记完成 → 1.2s 收束（reduced 300ms）→ close。
 */

const props = defineProps({
  card: {
    type: String,
    default: null,
    validator: (value) => value === null || CARDS.some((item) => item.id === value),
  },
})

const emit = defineEmits(['close', 'complete'])

const { isReducedMotion } = useReducedMotion()

const panelRef = ref(null)
const closing = ref(false)

let closeTimer = 0
let refreshFrame = 0

const cardMeta = computed(
  () => CARDS.find((item) => item.id === props.card) || null,
)
const isDone = computed(
  () => Boolean(props.card) && state.cards[props.card] === true,
)
const titleId = computed(
  () => `infringement-overlay-title-${props.card || 'none'}`,
)
const closeDelay = computed(() => (isReducedMotion.value ? 300 : 1200))

const { lock, unlock } = useScrollLock()

const { activate, deactivate } = useFocusTrap(panelRef, {
  onEscape: requestClose,
  initialFocus: '.infringement-overlay__close',
  // 关闭后由父级把焦点还给触发卡；这里不再覆盖一次，避免两个 rAF 抢焦点。
  restoreFocus: false,
})

function requestClose() {
  if (closing.value) return
  emit('close')
}

function handleComplete() {
  if (closing.value) return

  closing.value = true
  // 先写进度，再播收束；父级在 close 后解锁下一张 / 处理三卡完成。
  emit('complete')

  closeTimer = window.setTimeout(() => {
    closeTimer = 0
    emit('close')
  }, closeDelay.value)
}

onMounted(() => {
  lock()
  activate()

  refreshFrame = requestAnimationFrame(() => {
    refreshFrame = 0
    ScrollTrigger.refresh()
  })
})

onBeforeUnmount(() => {
  if (closeTimer) {
    clearTimeout(closeTimer)
    closeTimer = 0
  }
  if (refreshFrame) {
    cancelAnimationFrame(refreshFrame)
    refreshFrame = 0
  }
  deactivate()
  unlock()
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="cardMeta"
      class="overlay-layer infringement-overlay"
      :class="{ 'is-closing': closing }"
    >
      <div
        ref="panelRef"
        class="overlay-panel infringement-overlay__panel"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="titleId"
      >
        <header class="overlay-head infringement-overlay__head">
          <div class="infringement-overlay__heading">
            <p class="infringement-overlay__kicker">
              {{ cardMeta.no }} · {{ cardMeta.evidenceNo }}
            </p>
            <h2 :id="titleId" class="infringement-overlay__title">
              {{ cardMeta.title }}
            </h2>
            <div class="infringement-overlay__tags">
              <span class="infringement-overlay__tag">{{ cardMeta.tag }}</span>
              <span
                v-if="cardMeta.eyebrow"
                class="infringement-overlay__eyebrow"
              >
                {{ cardMeta.eyebrow }}
              </span>
            </div>
          </div>

          <button
            type="button"
            class="overlay-close infringement-overlay__close"
            @click="requestClose"
          >
            {{ FLOW.closeLabel }}
          </button>
        </header>

        <div class="overlay-scroll infringement-overlay__scroll">
          <FaceExperiment
            v-if="cardMeta.id === 'face'"
            :active="true"
            :done="isDone"
            @complete="handleComplete"
          />

          <div v-else class="infringement-overlay__card">
            <InfringementCardLead :card="cardMeta" />

            <VoiceBlindTest
              v-if="cardMeta.id === 'voice'"
              :active="true"
              @complete="handleComplete"
            />
            <WashTest
              v-else-if="cardMeta.id === 'wash'"
              :active="true"
              @complete="handleComplete"
            />
          </div>
        </div>

        <div
          v-if="closing"
          class="infringement-overlay__seal"
          role="status"
        >
          <span>{{ cardMeta.state.done }}</span>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.infringement-overlay {
  animation: infringement-layer-in 0.28s var(--ease-out) both;
}

.infringement-overlay__panel {
  position: relative;
  animation: infringement-panel-in 0.42s var(--ease-out) both;
}

.is-closing .infringement-overlay__panel {
  animation: infringement-panel-out 1.2s var(--ease-in-out) both;
}

@keyframes infringement-layer-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes infringement-panel-in {
  from {
    opacity: 0;
    transform: translateY(1.4rem) scale(0.995);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes infringement-panel-out {
  0%,
  48% {
    opacity: 1;
    transform: none;
  }
  74% {
    opacity: 0.94;
    transform: scale(0.992);
  }
  100% {
    opacity: 0;
    transform: scale(0.972);
  }
}

/* ---------------- header ---------------- */

.infringement-overlay__head {
  align-items: center;
  background:
    linear-gradient(90deg, var(--accent-soft), transparent 46%),
    var(--bg-2);
}

.infringement-overlay__heading {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: var(--space-2);
}

.infringement-overlay__kicker {
  color: var(--gold);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: var(--tracking-wider);
  line-height: 1.4;
}

.infringement-overlay__title {
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(1.45rem, 1.15rem + 1.4vw, 2.35rem);
  line-height: 1.24;
}

.infringement-overlay__tags {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2) var(--space-4);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.1em;
  line-height: 1.5;
}

.infringement-overlay__tag {
  padding: 0.15rem 0.5rem;
  border: var(--border-width) solid var(--alert);
  color: var(--alert);
}

.infringement-overlay__eyebrow {
  color: var(--ink-dim);
}

.infringement-overlay__close {
  width: auto;
  min-width: 2.75rem;
  height: auto;
  min-height: 2.75rem;
  padding: 0.5rem 0.85rem;
  color: var(--ink);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.06em;
  line-height: 1.4;
  text-align: center;
  white-space: nowrap;
}

/* ---------------- content ---------------- */

.infringement-overlay__scroll {
  padding-top: clamp(1.5rem, 3vw, 2.5rem);
}

.infringement-overlay__scroll > * {
  width: min(100%, 74rem);
  margin-inline: auto;
}

.infringement-overlay__card {
  display: flex;
  flex-direction: column;
  gap: clamp(1.75rem, 3.5vw, 2.75rem);
}

/* ---------------- 收束印章 ---------------- */

.infringement-overlay__seal {
  position: absolute;
  inset: 0;
  z-index: 6;
  display: grid;
  place-items: center;
  padding: var(--space-6);
  background: color-mix(in srgb, var(--scrim) 26%, transparent);
  pointer-events: none;
}

.infringement-overlay__seal span {
  padding: 0.95rem 1.5rem;
  border: 3px solid var(--alert);
  background: color-mix(in srgb, var(--bg) 76%, transparent);
  box-shadow:
    inset 0 0 0 2px var(--bg),
    inset 0 0 0 3px var(--alert);
  color: var(--alert);
  font-family: var(--font-serif);
  font-size: clamp(1.6rem, 1.2rem + 2vw, 2.8rem);
  font-weight: 600;
  letter-spacing: 0.3em;
  line-height: 1.2;
  transform: rotate(-4deg);
  animation: infringement-seal-in 0.5s cubic-bezier(0.2, 1.4, 0.4, 1) both;
}

@keyframes infringement-seal-in {
  from {
    opacity: 0;
    transform: rotate(-4deg) scale(1.55);
  }
  to {
    opacity: 0.95;
    transform: rotate(-4deg) scale(1);
  }
}

@media (max-width: 899px) {
  .infringement-overlay__head {
    align-items: flex-start;
    gap: var(--space-3);
  }

  .infringement-overlay__close {
    flex: 0 0 auto;
    align-self: flex-start;
  }

  .infringement-overlay__title {
    font-size: clamp(1.3rem, 5.6vw, 1.8rem);
  }
}

@media (max-width: 480px) {
  .infringement-overlay__head {
    flex-direction: column-reverse;
  }

  .infringement-overlay__close {
    align-self: flex-end;
  }
}
</style>
