<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import FaceExperiment from './FaceExperiment.vue'
import InfringementCardLead from './InfringementCardLead.vue'
import VoiceBlindTest from './VoiceBlindTest.vue'
import WashTest from './WashTest.vue'
import PaperCard from '@/components/design/PaperCard.vue'
import Pin3D from '@/components/design/Pin3D.vue'
import Stamp3D from '@/components/design/Stamp3D.vue'
import { CARDS } from '@/data/chapters/infringement.js'
import { useSceneNav } from '@/composables/useSceneNav.js'
import { useScrollLock } from '@/composables/useScrollLock.js'
import { useFocusTrap } from '@/composables/useFocusTrap.js'

/**
 * 三张卡的子幕。
 *
 * - Teleport 到 body，全屏 100dvh，内部可滚动；
 * - 打开：锁 body 滚动 + 焦点陷阱；Esc / ✕ 提前退出不标记完成、不推进；
 * - 子组件 emit complete → 只标记完成并展开底部“证据托盘”，保持打开，
 *   总结 / 结果 / note 仍可完整读完；
 * - 三卡未全部完成时，任何一张的完成按钮都是“返回到上一幕”，只关闭子幕回 hub；
 *   三卡全部完成后才变为“前往低俗化”，显式调用 useSceneNav().goToNext('vulgar')，
 *   不再有 1.2s / 300ms 自动 close。
 */

const props = defineProps({
  card: {
    type: String,
    default: null,
    validator: (value) => value === null || CARDS.some((item) => item.id === value),
  },
  /** 父级记录的“已归档”状态；重新打开已完成的卡时直接展示完成托盘。 */
  done: {
    type: Boolean,
    default: false,
  },
  /** 三张卡是否全部完成；决定完成按钮是“前往低俗化”还是“返回到上一幕”。 */
  allDone: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['close', 'complete'])

const { goToNext } = useSceneNav()

const panelRef = ref(null)
const completed = ref(Boolean(props.done))

let closeRequested = false

const cardMeta = computed(
  () => CARDS.find((item) => item.id === props.card) || null,
)
const titleId = computed(
  () => `infringement-overlay-title-${props.card || 'none'}`,
)
const doneLabel = computed(() =>
  props.allDone ? '前往产能章节' : '返回到上一幕',
)
const doneAnnouncement = computed(() =>
  cardMeta.value ? `${cardMeta.value.state.done}，${doneLabel.value}` : '',
)

const { lock, unlock } = useScrollLock()

const { deactivate } = useFocusTrap(panelRef, {
  onEscape: requestClose,
  initialFocus: '.infringement-overlay__close',
  // 关闭后由父级把焦点还给触发卡；这里不再覆盖一次，避免两个 rAF 抢焦点。
  restoreFocus: false,
})

function requestClose() {
  if (closeRequested) return
  closeRequested = true
  emit('close')
}

function handleComplete() {
  if (completed.value) return
  completed.value = true
  emit('complete')
}

function handleDoneAction() {
  if (!cardMeta.value) return
  // 三卡全部完成才推进到产能；否则只关闭子幕，回到三选一 hub。
  if (props.allDone) {
    // 显式推进；scene store 的转场守卫若暂时拒绝（正在换幕），
    // 保持子幕打开，访问者可以再点一次，避免“点了没反应又关掉”。
    if (!goToNext('capacity')) return
  }
  requestClose()
}

onMounted(() => {
  lock()
})

onBeforeUnmount(() => {
  deactivate()
  unlock()
})
</script>

<template>
  <Teleport to="body">
    <div v-if="cardMeta" class="overlay-layer infringement-overlay">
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
            aria-label="关闭"
            @click="requestClose"
          >
            <span aria-hidden="true">×</span>
          </button>
        </header>

        <div class="overlay-scroll infringement-overlay__scroll">
          <FaceExperiment
            v-if="cardMeta.id === 'face'"
            :active="true"
            :done="completed"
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

        <div v-if="completed" class="infringement-overlay__done">
          <PaperCard as="div" tone="kraft" class="infringement-overlay__tray">
            <Pin3D
              class="infringement-overlay__tray-pin pin-3d--pin-top"
              size="sm"
            />

            <p class="infringement-overlay__tray-meta">
              <span class="infringement-overlay__tray-kicker">
                {{ cardMeta.evidenceNo }}
              </span>
              <span class="infringement-overlay__tray-title">
                {{ cardMeta.title }} · {{ cardMeta.tag }}
              </span>
            </p>

            <Stamp3D
              class="infringement-overlay__tray-stamp"
              :text="cardMeta.state.done"
              tone="ink"
              size="sm"
              :angle="-5"
              :stamped="true"
            />

            <button
              type="button"
              class="btn-lined infringement-overlay__tray-btn"
              @click="handleDoneAction"
            >
              <span>{{ doneLabel }}</span>
              <span class="infringement-overlay__tray-arrow" aria-hidden="true">→</span>
            </button>
          </PaperCard>

          <p class="sr-only" role="status" aria-live="polite">
            {{ doneAnnouncement }}
          </p>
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
  padding: 0.15rem 0.55rem;
  border: var(--border-width) solid var(--alert);
  border-radius: var(--radius-tag);
  color: var(--alert);
}

.infringement-overlay__eyebrow {
  color: var(--ink-dim);
}

.infringement-overlay__close {
  width: 2.75rem;
  min-width: 2.75rem;
  height: 2.75rem;
  min-height: 2.75rem;
  padding: 0;
  border-radius: var(--radius-button);
  color: var(--ink);
  font-family: var(--font-mono);
  font-size: 1.4rem;
  line-height: 1;
  text-align: center;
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

/* ---------------- 完成：证据托盘 ---------------- */

.infringement-overlay__done {
  position: relative;
  z-index: 5;
  flex: 0 0 auto;
  padding:
    0.85rem
    max(var(--gutter), env(safe-area-inset-right))
    max(0.85rem, env(safe-area-inset-bottom))
    max(var(--gutter), env(safe-area-inset-left));
  border-top: var(--border-width) solid var(--line);
  background:
    linear-gradient(180deg, transparent, color-mix(in srgb, var(--bg) 76%, transparent) 42%),
    var(--bg-2);
  box-shadow: 0 -20px 44px -34px rgba(0, 0, 0, 0.8);
  animation: infringement-done-in 0.42s var(--ease-out) both;
}

@keyframes infringement-done-in {
  from {
    opacity: 0;
    transform: translateY(1.1rem);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

.infringement-overlay__tray.paper-card-3d {
  --pc-radius: var(--radius-panel);
  display: flex;
  width: min(100%, 74rem);
  align-items: center;
  gap: clamp(0.75rem, 2vw, 1.4rem);
  margin-inline: auto;
  padding: 0.85rem 1rem 0.85rem 1.35rem;
}

.infringement-overlay__tray-pin {
  z-index: 5;
}

.infringement-overlay__tray-meta {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 0.15rem;
  margin-right: auto;
  line-height: 1.4;
}

.infringement-overlay__tray-kicker {
  color: var(--ink-dim);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.16em;
}

.infringement-overlay__tray-title {
  overflow: hidden;
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(0.98rem, 0.92rem + 0.25vw, 1.12rem);
  font-weight: 600;
  letter-spacing: 0.02em;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.infringement-overlay__tray-stamp {
  flex: 0 0 auto;
  pointer-events: none;
}

.infringement-overlay__tray-btn {
  display: inline-flex;
  min-height: 2.9rem;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
  padding: 0.7rem 1.25rem;
  border: 1px solid color-mix(in srgb, var(--gold) 52%, var(--line));
  border-radius: var(--radius-button);
  background-color: var(--paper);
  background-image: linear-gradient(
    180deg,
    color-mix(in srgb, var(--paper-2) 74%, transparent),
    transparent
  );
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: clamp(0.94rem, 0.88rem + 0.25vw, 1.05rem);
  letter-spacing: 0.06em;
  line-height: 1.35;
  cursor: pointer;
  transition:
    color var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out),
    transform var(--duration-fast) var(--ease-out),
    box-shadow var(--duration-fast) var(--ease-out);
}

.infringement-overlay__tray-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
  transform: translateY(-2px);
}

.infringement-overlay__tray-btn:focus-visible {
  outline: 2px solid var(--focus-ring, var(--accent));
  outline-offset: 3px;
}

.infringement-overlay__tray-arrow {
  font-family: var(--font-mono);
  font-size: 0.9em;
  opacity: 0.7;
  transition: transform var(--duration-fast) var(--ease-out);
}

.infringement-overlay__tray-btn:hover .infringement-overlay__tray-arrow {
  transform: translateX(3px);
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

@media (max-width: 720px) {
  .infringement-overlay__done {
    padding:
      0.7rem
      max(0.85rem, env(safe-area-inset-right))
      max(0.7rem, env(safe-area-inset-bottom))
      max(0.85rem, env(safe-area-inset-left));
  }

  .infringement-overlay__tray.paper-card-3d {
    flex-wrap: wrap;
    gap: 0.55rem;
    padding: 0.85rem 0.9rem;
  }

  .infringement-overlay__tray-meta {
    width: 100%;
  }

  .infringement-overlay__tray-stamp {
    display: none;
  }

  .infringement-overlay__tray-btn {
    width: 100%;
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

@media (prefers-reduced-motion: reduce) {
  .infringement-overlay,
  .infringement-overlay__panel,
  .infringement-overlay__done {
    animation: none;
  }
}
</style>
