<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { media } from '@/assets/media.js'
import { useReducedMotion } from '@/composables/useReducedMotion.js'

/**
 * 证物 1-1 · 三帧分镜。
 *
 * 交互来自原脚本 script-2.js 1243–1283 行：
 * 进入视口（阈值 0.35）自动播放一次 → 逐帧切换 + 字幕 + 进度条 → 露出重放。
 * reduced / static：不自动播放，直接停在最终帧，并提供重放。
 * 所有定时器与 IntersectionObserver 都在卸载时清理。
 */

const props = defineProps({
  anchor: {
    type: String,
    default: 'ev21',
  },
  title: {
    type: String,
    default: '',
  },
  dossier: {
    type: Object,
    default: () => ({}),
  },
  frames: {
    type: Array,
    default: () => [],
  },
  note: {
    type: String,
    default: '',
  },
  replay: {
    type: String,
    default: '',
  },
})

const { isReducedMotion } = useReducedMotion()

const stageEl = ref(null)

const frameList = computed(() =>
  props.frames.map((frame) => ({
    ...frame,
    asset: media.storyboard.find((item) => item.id === frame.imageKey) || null,
  })),
)

const lastIndex = Math.max(props.frames.length - 1, 0)
const initialIndex = isReducedMotion.value ? lastIndex : 0
const activeIndex = ref(initialIndex)
const caption = ref(props.frames[initialIndex]?.caption || '')
const playing = ref(false)
const finished = ref(isReducedMotion.value)

const STEP_DELAY = 1900
const REPLAY_DELAY = 1500
const REDUCED_STEP_DELAY = 900
const REDUCED_REPLAY_DELAY = 700

const timers = new Set()
let observer = null
let autoPlayed = false

const progress = computed(() => {
  const total = frameList.value.length
  if (!total || activeIndex.value < 0) return 0
  return ((activeIndex.value + 1) / total) * 100
})

function schedule(callback, delay) {
  const id = window.setTimeout(() => {
    timers.delete(id)
    callback()
  }, delay)
  timers.add(id)
  return id
}

function clearTimers() {
  timers.forEach((id) => window.clearTimeout(id))
  timers.clear()
}

function stateFor(index) {
  if (index === activeIndex.value) return 'is-on'
  if (index < activeIndex.value) return 'is-done'
  return ''
}

function play() {
  const list = frameList.value
  if (!list.length) return

  clearTimers()
  autoPlayed = true
  playing.value = true
  finished.value = false
  activeIndex.value = 0
  caption.value = list[0].caption || ''

  const step = isReducedMotion.value ? REDUCED_STEP_DELAY : STEP_DELAY
  const replayDelay = isReducedMotion.value ? REDUCED_REPLAY_DELAY : REPLAY_DELAY

  for (let index = 1; index < list.length; index += 1) {
    schedule(() => {
      activeIndex.value = index
      caption.value = list[index].caption || ''
    }, index * step)
  }

  schedule(() => {
    playing.value = false
    finished.value = true
  }, (list.length - 1) * step + replayDelay)
}

function showFinalFrame() {
  clearTimers()
  playing.value = false
  finished.value = true
  activeIndex.value = lastIndex
  caption.value = frameList.value[lastIndex]?.caption || ''
}

watch(isReducedMotion, (reduced) => {
  if (reduced) showFinalFrame()
})

onMounted(() => {
  if (isReducedMotion.value) return
  if (typeof window.IntersectionObserver !== 'function' || !stageEl.value) return

  observer = new window.IntersectionObserver(
    (entries) => {
      if (autoPlayed) return
      if (!entries.some((entry) => entry.isIntersecting)) return
      if (observer) {
        observer.disconnect()
        observer = null
      }
      play()
    },
    { threshold: 0.35 },
  )

  observer.observe(stageEl.value)
})

onBeforeUnmount(() => {
  clearTimers()
  if (observer) {
    observer.disconnect()
    observer = null
  }
})
</script>

<template>
  <div :id="anchor" class="sb" role="group" :aria-label="title">
    <p v-if="title" class="sb__title">{{ title }}</p>

    <div class="sb__head">
      <span class="sb__tag">{{ dossier.tag }}</span>
      <span class="sb__dossier">{{ dossier.title }}</span>
    </div>

    <div ref="stageEl" class="sb__stage">
      <figure
        v-for="(frame, index) in frameList"
        :key="frame.no || index"
        class="sb__frame"
        :class="stateFor(index)"
      >
        <picture v-if="frame.asset">
          <source :srcset="frame.asset.avif" type="image/avif" />
          <source :srcset="frame.asset.webp" type="image/webp" />
          <img
            :src="frame.asset.webp"
            :alt="frame.alt"
            :width="frame.asset.width"
            :height="frame.asset.height"
            decoding="async"
          />
        </picture>
        <span class="sb__no" aria-hidden="true">{{ frame.no }}</span>
      </figure>

      <button
        v-if="replay"
        type="button"
        class="sb__replay"
        :disabled="playing || !finished"
        @click="play"
      >
        {{ replay }}
      </button>

      <p class="sb__cap" aria-live="polite" aria-atomic="true">{{ caption }}</p>

      <div class="sb__progress" aria-hidden="true">
        <span class="sb__bar" :style="{ width: `${progress}%` }"></span>
      </div>
    </div>

    <p v-if="note" class="sb__note">{{ note }}</p>
  </div>
</template>

<style scoped>
.sb {
  position: relative;
  min-width: 0;
  max-width: 60rem;
  margin: clamp(1rem, 2vw, 1.4rem) auto 0;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--gold) 38%, var(--line));
  border-radius: var(--radius-card);
  background: var(--paper-2);
  box-shadow: var(--shadow-1);
  scroll-margin-top: clamp(5rem, 12vh, 7rem);
}

.sb__title {
  padding: 0.8rem 1rem;
  border-bottom: var(--border-width) solid var(--line);
  color: var(--ink);
  font-family: var(--font-serif);
  font-size: var(--text-md);
  line-height: 1.6;
  letter-spacing: 0.02em;
  text-wrap: pretty;
  overflow-wrap: anywhere;
}

.sb__head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.2rem 0.9rem;
  padding: 0.55rem 1rem;
  border-bottom: var(--border-width) solid var(--line);
  background: color-mix(in srgb, var(--paper) 72%, transparent);
}

.sb__tag {
  color: color-mix(in srgb, var(--gold) 74%, var(--ink));
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.12em;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.sb__dossier {
  min-width: 0;
  color: var(--ink-dim);
  font-family: var(--font-serif);
  font-size: var(--text-xs);
  letter-spacing: 0.03em;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.sb__stage {
  position: relative;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  background: #050c0a;
  isolation: isolate;
}

.sb__frame {
  position: absolute;
  inset: 0;
  margin: 0;
  opacity: 0;
  transform: scale(1.06);
  transition:
    opacity 0.9s var(--ease-out),
    transform 2.2s var(--ease-out),
    filter 0.9s var(--ease-out);
}

.sb__frame.is-on {
  opacity: 1;
  transform: none;
}

.sb__frame.is-done {
  opacity: 0.34;
  transform: none;
  filter: sepia(0.45) brightness(0.72) saturate(0.82);
}

.sb__frame picture,
.sb__frame img {
  display: block;
  width: 100%;
  height: 100%;
}

.sb__frame img {
  object-fit: cover;
}

.sb__no {
  position: absolute;
  top: 0.6rem;
  left: 0.6rem;
  z-index: 2;
  display: grid;
  place-items: center;
  width: 1.9rem;
  height: 1.9rem;
  border: 1px solid color-mix(in srgb, var(--gold) 60%, transparent);
  border-radius: 50%;
  background: rgba(5, 12, 10, 0.74);
  color: #f4e6c4;
  font-family: var(--font-serif);
  font-size: 0.9rem;
  font-weight: 700;
  line-height: 1;
}

.sb__replay {
  position: absolute;
  top: 0.6rem;
  right: 0.6rem;
  z-index: 5;
  padding: 0.3rem 0.6rem;
  border: 1px solid color-mix(in srgb, var(--gold) 55%, transparent);
  border-radius: var(--radius-button);
  background: rgba(5, 12, 10, 0.82);
  color: var(--gold);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.04em;
  line-height: 1.4;
  transition:
    background-color var(--duration-fast) var(--ease-out),
    color var(--duration-fast) var(--ease-out),
    opacity var(--duration-fast) var(--ease-out);
}

.sb__replay:hover:not(:disabled) {
  background: color-mix(in srgb, var(--gold) 24%, rgba(5, 12, 10, 0.86));
  color: #f5e7c6;
}

.sb__replay:disabled {
  opacity: 0.45;
  cursor: default;
}

.sb__cap {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 3;
  display: flex;
  align-items: flex-end;
  min-height: 4.3rem;
  margin: 0;
  padding: 2.4rem 1rem 1rem;
  background: linear-gradient(
    180deg,
    transparent,
    rgba(4, 10, 8, 0.55) 40%,
    rgba(4, 10, 8, 0.92)
  );
  color: #f1e2c2;
  font-size: var(--text-sm);
  line-height: 1.75;
  text-shadow: 0 1px 8px rgba(0, 0, 0, 0.5);
}

.sb__progress {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 6;
  height: 4px;
  background: rgba(217, 178, 106, 0.2);
}

.sb__bar {
  display: block;
  height: 100%;
  background: linear-gradient(
    90deg,
    color-mix(in srgb, var(--gold) 66%, #000),
    var(--gold)
  );
  transition: width 1.8s linear;
}

.sb__note {
  padding: 0.7rem 1rem 0.8rem;
  border-top: var(--border-width) solid var(--line);
  color: var(--ink-dim);
  font-size: var(--text-xs);
  line-height: 1.8;
  letter-spacing: 0.02em;
}

@media (max-width: 640px) {
  .sb__title {
    padding: 0.65rem 0.75rem;
    font-size: var(--text-sm);
  }

  .sb__head {
    padding: 0.45rem 0.75rem;
    gap: 0.15rem 0.5rem;
  }

  .sb__no {
    top: 0.45rem;
    left: 0.45rem;
    width: 1.6rem;
    height: 1.6rem;
    font-size: 0.78rem;
  }

  .sb__replay {
    top: 0.45rem;
    right: 0.45rem;
  }

  .sb__cap {
    min-height: 4.6rem;
    padding: 2rem 0.75rem 0.9rem;
    font-size: 0.78rem;
  }

  .sb__note {
    padding: 0.6rem 0.75rem 0.7rem;
  }
}
</style>
