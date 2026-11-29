<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { newMedia } from '@/assets/new/media.js'
import { useReducedMotion } from '@/composables/useReducedMotion.js'

/**
 * 证物 1-1 · 三帧重放 + 两段证物视频。
 *
 * 三张图（虚构本人 → 虚构反派 → 对比图）首次进入视口自动切帧一次，
 * 显示当前图、caption 与进度；结束后可“重放三帧”。
 * 图片统一 4:3（小屏 4:5）取景框 + object-fit: contain，不裁关键脸；
 * 对比图是横构图，在同一取景框里自然铺满，视觉上比两张竖图更宽。
 * 视频两段取自 newMedia.intake，muted / loop / playsinline / autoplay，
 * 离开视口暂停、回到视口续播，避免 7MB 素材在后台空转。
 *
 * reduced / static：不自动播放，直接停在最后一帧（对比图），重放仍可用。
 * 所有定时器与 IntersectionObserver 都在卸载时清理。
 */

const props = defineProps({
  frames: {
    type: Array,
    default: () => [],
  },
  videos: {
    type: Array,
    default: () => [],
  },
  replay: {
    type: String,
    default: '',
  },
  note: {
    type: String,
    default: '',
  },
})

const { isReducedMotion } = useReducedMotion()

const stageEl = ref(null)
const videosEl = ref(null)

const frameList = computed(() =>
  props.frames
    .map((frame) => ({
      ...frame,
      src: newMedia.intake[frame.mediaKey] || '',
    }))
    .filter((frame) => frame.src),
)

const videoList = computed(() =>
  props.videos
    .map((video) => ({
      ...video,
      src: newMedia.intake[video.mediaKey] || '',
    }))
    .filter((video) => video.src),
)

const lastIndex = computed(() => Math.max(frameList.value.length - 1, 0))
const startIndex = isReducedMotion.value ? lastIndex.value : 0
const activeIndex = ref(startIndex)
const playing = ref(false)
const finished = ref(isReducedMotion.value)

const activeFrame = computed(() => frameList.value[activeIndex.value] || null)
const caption = computed(() => activeFrame.value?.caption || '')
const progress = computed(() => {
  const total = frameList.value.length
  if (!total) return 0
  return ((Math.min(activeIndex.value, total - 1) + 1) / total) * 100
})
const counter = computed(() => {
  const total = frameList.value.length
  if (!total) return ''
  const current = Math.min(activeIndex.value + 1, total)
  return `${String(current).padStart(2, '0')} / ${String(total).padStart(2, '0')}`
})

const STEP_DELAY = 1900
const FINISH_DELAY = 1100
const REDUCED_STEP_DELAY = 700
const REDUCED_FINISH_DELAY = 500

const timers = new Set()
let frameObserver = null
let videoObserver = null
let autoPlayed = false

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

function play() {
  const list = frameList.value
  if (!list.length) return

  clearTimers()
  autoPlayed = true
  playing.value = true
  finished.value = false
  activeIndex.value = 0

  const step = isReducedMotion.value ? REDUCED_STEP_DELAY : STEP_DELAY
  const finishDelay = isReducedMotion.value ? REDUCED_FINISH_DELAY : FINISH_DELAY

  for (let index = 1; index < list.length; index += 1) {
    schedule(() => {
      activeIndex.value = index
    }, index * step)
  }

  schedule(() => {
    playing.value = false
    finished.value = true
  }, (list.length - 1) * step + finishDelay)
}

function showFinalFrame() {
  clearTimers()
  playing.value = false
  finished.value = true
  activeIndex.value = lastIndex.value
}

function playVideo(video) {
  if (!video) return
  try {
    const result = video.play()
    if (result && typeof result.catch === 'function') result.catch(() => {})
  } catch (error) {
    /* 自动播放被策略拦下时保持静默，用户仍能看到首帧 */
  }
}

watch(isReducedMotion, (reduced) => {
  if (reduced) showFinalFrame()
})

onMounted(() => {
  if (!isReducedMotion.value && frameList.value.length) {
    if (typeof window.IntersectionObserver !== 'function' || !stageEl.value) {
      play()
    } else {
      frameObserver = new window.IntersectionObserver(
        (entries) => {
          if (autoPlayed) return
          if (!entries.some((entry) => entry.isIntersecting)) return
          if (frameObserver) {
            frameObserver.disconnect()
            frameObserver = null
          }
          play()
        },
        { threshold: 0.35 },
      )
      frameObserver.observe(stageEl.value)
    }
  }

  if (!videoList.value.length || !videosEl.value) return
  if (typeof window.IntersectionObserver !== 'function') return

  const videos = Array.from(videosEl.value.querySelectorAll('video'))
  if (!videos.length) return

  videoObserver = new window.IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const video = entry.target
        if (entry.isIntersecting) playVideo(video)
        else video.pause()
      })
    },
    { threshold: 0.2 },
  )

  videos.forEach((video) => videoObserver.observe(video))
})

onBeforeUnmount(() => {
  clearTimers()
  if (frameObserver) {
    frameObserver.disconnect()
    frameObserver = null
  }
  if (videoObserver) {
    videoObserver.disconnect()
    videoObserver = null
  }
})
</script>

<template>
  <div class="iev">
    <div v-if="frameList.length" ref="stageEl" class="iev__stage">
      <figure
        v-for="(frame, index) in frameList"
        :key="`${frame.mediaKey}-${index}`"
        class="iev__frame"
        :class="{ 'is-on': index === activeIndex }"
        :aria-hidden="index === activeIndex ? undefined : 'true'"
      >
        <img class="iev__bg" :src="frame.src" alt="" aria-hidden="true" />
        <img class="iev__photo" :src="frame.src" :alt="frame.alt" decoding="async" />
      </figure>

      <div class="iev__hud">
        <span v-if="counter" class="iev__count">{{ counter }}</span>
        <button
          v-if="replay"
          type="button"
          class="iev__replay"
          :disabled="playing || !finished"
          @click="play"
        >
          {{ replay }}
        </button>
      </div>

      <p class="iev__cap" aria-live="polite" aria-atomic="true">{{ caption }}</p>

      <div class="iev__progress" aria-hidden="true">
        <span class="iev__bar" :style="{ width: `${progress}%` }"></span>
      </div>
    </div>

    <p v-if="note" class="iev__note">{{ note }}</p>

    <div v-if="videoList.length" ref="videosEl" class="iev__videos">
      <figure
        v-for="video in videoList"
        :key="video.id || video.mediaKey"
        class="iev__video"
      >
        <video
          :src="video.src"
          :aria-label="video.caption"
          autoplay
          muted
          loop
          playsinline
          preload="metadata"
        ></video>
        <figcaption class="iev__video-cap">{{ video.caption }}</figcaption>
      </figure>
    </div>
  </div>
</template>

<style scoped>
.iev {
  --iev-dark: #050c0a;
  --iev-edge: #0b1512;
  --iev-ink: #f1e2c2;
  min-width: 0;
  margin-top: clamp(0.9rem, 2vw, 1.3rem);
}

/* ============================================================
   三帧取景框
   ============================================================ */

.iev__stage {
  position: relative;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--gold) 34%, #000);
  border-radius: var(--radius-card);
  background:
    radial-gradient(115% 92% at 50% 40%, #0d1714 0%, var(--iev-dark) 66%),
    var(--iev-dark);
  box-shadow:
    var(--shadow-1),
    inset 0 0 3.2rem rgba(0, 0, 0, 0.55);
  isolation: isolate;
}

/* 内框：给暗色取景框留一圈“证物台”边线，不遮图。 */
.iev__stage::before {
  content: "";
  position: absolute;
  inset: 0.55rem;
  z-index: 2;
  border: 1px solid color-mix(in srgb, var(--gold) 15%, transparent);
  pointer-events: none;
}

.iev__frame {
  position: absolute;
  inset: 0;
  z-index: 1;
  display: grid;
  place-items: center;
  margin: 0;
  padding: clamp(0.55rem, 1.6vw, 1rem);
  opacity: 0;
  transform: scale(1.012);
  transition:
    opacity 0.6s var(--ease-out),
    transform 1.8s var(--ease-out);
}

.iev__frame.is-on {
  opacity: 1;
  transform: none;
}

/* 竖图两侧的留白用同图虚化填满，取景框不出现大片死黑。 */
.iev__bg {
  position: absolute;
  inset: 0;
  z-index: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  filter: blur(26px) saturate(0.68) brightness(0.36);
  transform: scale(1.1);
  opacity: 0.55;
  pointer-events: none;
}

.iev__photo {
  position: relative;
  z-index: 1;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: center;
  filter: saturate(0.96) contrast(1.02);
}

.iev__hud {
  position: absolute;
  top: clamp(0.55rem, 1.4vw, 0.85rem);
  right: clamp(0.55rem, 1.4vw, 0.85rem);
  left: clamp(0.55rem, 1.4vw, 0.85rem);
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  pointer-events: none;
}

.iev__count {
  padding: 0.2rem 0.5rem;
  border: 1px solid color-mix(in srgb, var(--gold) 34%, transparent);
  background: rgba(4, 9, 7, 0.78);
  color: color-mix(in srgb, var(--gold) 82%, #f7ecd4);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.14em;
  line-height: 1.5;
}

.iev__replay {
  pointer-events: auto;
  padding: 0.32rem 0.7rem;
  border: 1px solid color-mix(in srgb, var(--gold) 52%, transparent);
  border-radius: var(--radius-button);
  background: rgba(4, 9, 7, 0.82);
  color: var(--gold);
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  letter-spacing: 0.04em;
  line-height: 1.5;
  transition:
    background-color var(--duration-fast) var(--ease-out),
    color var(--duration-fast) var(--ease-out),
    opacity var(--duration-fast) var(--ease-out);
}

.iev__replay:hover:not(:disabled) {
  background: color-mix(in srgb, var(--gold) 24%, rgba(4, 9, 7, 0.88));
  color: #f6e8c8;
}

.iev__replay:disabled {
  opacity: 0.45;
  cursor: default;
}

.iev__replay:focus-visible {
  outline: 2px solid var(--gold);
  outline-offset: 2px;
}

.iev__cap {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 4;
  display: flex;
  align-items: flex-end;
  min-height: 4.2rem;
  margin: 0;
  padding: 2.7rem clamp(0.85rem, 2.4vw, 1.4rem) 1.05rem;
  background: linear-gradient(
    180deg,
    transparent,
    rgba(4, 9, 7, 0.55) 38%,
    rgba(4, 9, 7, 0.94)
  );
  color: var(--iev-ink);
  font-size: var(--text-sm);
  line-height: 1.7;
  text-shadow: 0 1px 8px rgba(0, 0, 0, 0.55);
}

.iev__progress {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 6;
  height: 3px;
  background: rgba(217, 178, 106, 0.18);
}

.iev__bar {
  display: block;
  height: 100%;
  background: linear-gradient(
    90deg,
    color-mix(in srgb, var(--gold) 58%, #000),
    var(--gold)
  );
  transition: width 1.8s linear;
}

.iev__note {
  margin-top: 0.55rem;
  color: var(--ink-dim);
  font-size: var(--text-xs);
  letter-spacing: 0.03em;
  line-height: 1.7;
}

/* ============================================================
   两段证物视频：暗框 + 竖幅，横排，小屏纵向
   ============================================================ */

.iev__videos {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: center;
  gap: clamp(0.75rem, 2vw, 1.15rem);
  margin-top: clamp(1rem, 2vw, 1.35rem);
}

.iev__video {
  flex: 0 0 auto;
  width: clamp(9.5rem, 19vw, 14rem);
  min-width: 0;
  margin: 0;
  overflow: hidden;
  border: 2px solid var(--iev-edge);
  border-radius: var(--radius-md);
  background: var(--iev-dark);
  box-shadow:
    0 0 0 1px color-mix(in srgb, var(--gold) 24%, transparent),
    0 12px 28px -18px rgba(0, 0, 0, 0.82);
}

.iev__video video {
  display: block;
  width: 100%;
  aspect-ratio: 9 / 16;
  object-fit: cover;
  background: #000;
}

.iev__video-cap {
  padding: 0.5rem 0.65rem 0.6rem;
  border-top: 1px solid #1a2723;
  background: #09110e;
  color: #e9dcc0;
  font-size: var(--text-xs);
  letter-spacing: 0.03em;
  line-height: 1.7;
  text-align: center;
}

/* ============================================================
   小屏
   ============================================================ */

@media (max-width: 640px) {
  .iev__stage {
    aspect-ratio: 4 / 5;
  }

  .iev__cap {
    min-height: 4.4rem;
    padding: 2.2rem 0.8rem 0.9rem;
    font-size: 0.78rem;
  }

  .iev__videos {
    flex-direction: column;
    align-items: center;
  }

  .iev__video {
    width: min(100%, 16rem);
  }
}

@media (prefers-reduced-motion: reduce) {
  .iev__frame,
  .iev__bar,
  .iev__replay {
    transition: none;
  }
}
</style>
